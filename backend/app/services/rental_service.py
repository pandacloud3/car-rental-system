from datetime import date
from decimal import Decimal
from typing import Optional
from fastapi import HTTPException, status
from app.models.entities import Car, Client, Fine, Rental
from app.patterns.decorator_fines import (
    BaseRentalCost,
    DamageFineCharge,
    IRentalCost,
    LateReturnFineCharge,
)
from app.patterns.factory_reports import (
    FinancialReportCreator,
    OccupancyReportCreator,
    ReportCreator,
)
from app.patterns.state_lifecycle import get_rental_state
from app.patterns.strategy_pricing import select_pricing
from app.repositories.interfaces import (
    ICarRepository,
    IClientRepository,
    IRentalRepository,
)
from app.schemas.dto import CarCreate, CarUpdate, ClientCreate, FineInput


class RentalService:
    """Фасад бізнес-логіки пункту прокату з впровадженням залежностей через конструктор."""

    def __init__(
        self,
        car_repo: ICarRepository,
        client_repo: IClientRepository,
        rental_repo: IRentalRepository,
    ):
        self._car_repo = car_repo
        self._client_repo = client_repo
        self._rental_repo = rental_repo

    def list_cars(
        self,
        car_type: Optional[str] = None,
        brand: Optional[str] = None,
        available: Optional[bool] = None,
        sort_by: Optional[str] = None,
    ) -> list[Car]:
        return self._car_repo.get_all(car_type, brand, available, sort_by)

    def get_car(self, car_id: int) -> Car:
        car = self._car_repo.get_by_id(car_id)
        if not car:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Автомобіль не знайдено",
            )
        return car

    def create_car(self, data: CarCreate) -> Car:
        car = Car(**data.model_dump())
        return self._car_repo.save(car)

    def update_car(self, car_id: int, data: CarUpdate) -> Car:
        car = self.get_car(car_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(car, field, value)
        return self._car_repo.save(car)

    def delete_car(self, car_id: int) -> None:
        car = self.get_car(car_id)
        if not car.is_available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Неможливо видалити авто, яке зараз перебуває в прокаті",
            )
        self._car_repo.delete(car_id)

    def list_clients(self) -> list[Client]:
        return self._client_repo.get_all()

    def register_client(self, data: ClientCreate) -> Client:
        existing = self._client_repo.get_by_phone(data.phone)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Клієнт із таким номером телефону вже зареєстрований",
            )
        client = Client(**data.model_dump())
        return self._client_repo.save(client)

    def get_client_rentals(self, client_id: int) -> list[Rental]:
        client = self._client_repo.get_by_id(client_id)
        if not client:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Клієнта не знайдено",
            )
        return self._rental_repo.get_by_client(client_id)

    def list_rentals(self) -> list[Rental]:
        return self._rental_repo.get_all()

    def calculate_quote(
        self, car_id: int, issue_date: date, expected_return_date: date
    ) -> dict:
        """Розраховує попередню вартість прокату та заставу за обраною стратегією (Strategy)."""
        days = (expected_return_date - issue_date).days
        if days <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Дата повернення має бути пізнішою за дату видачі",
            )
        car = self.get_car(car_id)
        strategy = select_pricing(car, days)
        base_cost = strategy.calculate(car, days)
        deposit = Decimal(str(car.deposit_amount))
        return {
            "car_id": car.id,
            "days": days,
            "pricing_strategy": strategy.name,
            "daily_rate": car.daily_rate,
            "base_cost": base_cost,
            "deposit_amount": deposit,
            "total_with_deposit": base_cost + deposit,
        }

    def create_rental(
        self,
        client_id: int,
        car_id: int,
        issue_date: date,
        expected_return_date: date,
    ) -> Rental:
        """Оформлює нову угоду прокату, фіксує заставу та позначає авто як зайняте."""
        client = self._client_repo.get_by_id(client_id)
        if not client:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Клієнта не знайдено",
            )

        car = self.get_car(car_id)
        if not car.is_available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Обраний автомобіль зараз недоступний для прокату",
            )

        quote = self.calculate_quote(car_id, issue_date, expected_return_date)
        rental = Rental(
            car_id=car.id,
            client_id=client.id,
            issue_date=issue_date,
            expected_return_date=expected_return_date,
            deposit_paid=quote["deposit_amount"],
            deposit_returned=False,
            base_cost=quote["base_cost"],
            total_cost=quote["base_cost"],
            status="ACTIVE",
        )
        car.is_available = False
        self._car_repo.save(car)
        return self._rental_repo.save(rental)

    def return_car(
        self,
        rental_id: int,
        actual_return_date: date,
        damage_fines: list[FineInput],
        send_to_repair: bool = False,
    ) -> Rental:
        """Оформлює повернення авто, нараховує штрафи (Decorator) та змінює стан угоди (State)."""
        rental = self._rental_repo.get_by_id(rental_id)
        if not rental:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Угоду прокату не знайдено",
            )

        cost_component: IRentalCost = BaseRentalCost(rental.base_cost)

        overdue_days = (actual_return_date - rental.expected_return_date).days
        if overdue_days > 0:
            daily_penalty = Decimal(str(rental.car.daily_rate)) * Decimal("1.5")
            cost_component = LateReturnFineCharge(
                cost_component, overdue_days, daily_penalty
            )

        for fine in damage_fines:
            cost_component = DamageFineCharge(cost_component, fine.amount, fine.reason)

        breakdown = cost_component.get_breakdown()
        applied_fines = [item for item in breakdown if item["is_fine"]]

        current_state = get_rental_state(rental.status)
        try:
            current_state.process_return(rental, has_fines=len(applied_fines) > 0)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=str(exc)
            ) from exc

        rental.actual_return_date = actual_return_date
        rental.total_cost = cost_component.get_total()
        for item in applied_fines:
            rental.fines.append(Fine(reason=item["reason"], amount=item["amount"]))

        updated_rental = self._rental_repo.save(rental)

        car = self.get_car(rental.car_id)
        car.is_available = not send_to_repair
        self._car_repo.save(car)

        return updated_rental

    def generate_report(self, report_type: str) -> dict:
        """Генерує аналітичний звіт через фабричний метод (Factory Method)."""
        creators: dict[str, ReportCreator] = {
            "occupancy": OccupancyReportCreator(),
            "financial": FinancialReportCreator(),
        }
        creator = creators.get(report_type)
        if not creator:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Невідомий тип звіту. Доступні: occupancy, financial",
            )
        cars = self._car_repo.get_all()
        rentals = self._rental_repo.get_all()
        fines = [fine for r in rentals for fine in r.fines]
        return creator.generate(cars, rentals, fines)
