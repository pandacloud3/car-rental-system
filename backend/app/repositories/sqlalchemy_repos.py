from typing import Optional
from sqlalchemy.orm import Session, joinedload
from app.models.entities import Car, Client, Rental
from app.repositories.interfaces import (
    ICarRepository,
    IClientRepository,
    IRentalRepository,
)


class SqlAlchemyCarRepository(ICarRepository):
    def __init__(self, db: Session):
        self._db = db

    def get_all(
        self,
        car_type: Optional[str] = None,
        brand: Optional[str] = None,
        available: Optional[bool] = None,
        sort_by: Optional[str] = None,
    ) -> list[Car]:
        query = self._db.query(Car)
        if car_type:
            query = query.filter(Car.car_type.ilike(f"%{car_type}%"))
        if brand:
            query = query.filter(Car.brand.ilike(f"%{brand}%"))
        if available is not None:
            query = query.filter(Car.is_available == available)

        sort_map = {
            "price_asc": Car.daily_rate.asc(),
            "price_desc": Car.daily_rate.desc(),
            "year_desc": Car.year.desc(),
            "year_asc": Car.year.asc(),
        }
        if sort_by in sort_map:
            query = query.order_by(sort_map[sort_by])
        else:
            query = query.order_by(Car.id.asc())

        return query.all()

    def get_by_id(self, car_id: int) -> Optional[Car]:
        return self._db.query(Car).filter(Car.id == car_id).first()

    def save(self, car: Car) -> Car:
        self._db.add(car)
        self._db.commit()
        self._db.refresh(car)
        return car

    def delete(self, car_id: int) -> bool:
        car = self.get_by_id(car_id)
        if not car:
            return False
        self._db.delete(car)
        self._db.commit()
        return True


class SqlAlchemyClientRepository(IClientRepository):
    def __init__(self, db: Session):
        self._db = db

    def get_all(self) -> list[Client]:
        return self._db.query(Client).order_by(Client.id.asc()).all()

    def get_by_id(self, client_id: int) -> Optional[Client]:
        return self._db.query(Client).filter(Client.id == client_id).first()

    def get_by_phone(self, phone: str) -> Optional[Client]:
        return self._db.query(Client).filter(Client.phone == phone).first()

    def save(self, client: Client) -> Client:
        self._db.add(client)
        self._db.commit()
        self._db.refresh(client)
        return client


class SqlAlchemyRentalRepository(IRentalRepository):
    def __init__(self, db: Session):
        self._db = db

    def get_all(self) -> list[Rental]:
        return (
            self._db.query(Rental)
            .options(joinedload(Rental.car), joinedload(Rental.client), joinedload(Rental.fines))
            .order_by(Rental.id.desc())
            .all()
        )

    def get_by_id(self, rental_id: int) -> Optional[Rental]:
        return (
            self._db.query(Rental)
            .options(joinedload(Rental.car), joinedload(Rental.client), joinedload(Rental.fines))
            .filter(Rental.id == rental_id)
            .first()
        )

    def get_by_client(self, client_id: int) -> list[Rental]:
        return (
            self._db.query(Rental)
            .options(joinedload(Rental.car), joinedload(Rental.fines))
            .filter(Rental.client_id == client_id)
            .order_by(Rental.id.desc())
            .all()
        )

    def save(self, rental: Rental) -> Rental:
        self._db.add(rental)
        self._db.commit()
        self._db.refresh(rental)
        return rental
