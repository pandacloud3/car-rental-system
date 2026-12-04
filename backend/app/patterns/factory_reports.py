from abc import ABC, abstractmethod
from decimal import Decimal
from app.models.entities import Car, Fine, Rental


class IReport(ABC):
    @abstractmethod
    def build(self, cars: list[Car], rentals: list[Rental], fines: list[Fine]) -> dict:
        pass


class OccupancyReport(IReport):
    """Звіт по наявних автомобілях у розрізі їх зайнятості."""

    def build(self, cars: list[Car], rentals: list[Rental], fines: list[Fine]) -> dict:
        total_cars = len(cars)
        available_cars = sum(1 for c in cars if c.is_available)
        rented_cars = total_cars - available_cars
        occupancy_rate = round((rented_cars / total_cars) * 100, 1) if total_cars else 0.0

        by_type: dict[str, dict] = {}
        cars_details = []
        for car in cars:
            car_rentals = [r for r in rentals if r.car_id == car.id]
            active_rental = next((r for r in car_rentals if r.status == "ACTIVE"), None)

            t = car.car_type
            if t not in by_type:
                by_type[t] = {"car_type": t, "total": 0, "available": 0, "rented": 0}
            by_type[t]["total"] += 1
            if car.is_available:
                by_type[t]["available"] += 1
            else:
                by_type[t]["rented"] += 1

            cars_details.append({
                "car_id": car.id,
                "name": f"{car.brand} {car.model} ({car.year})",
                "car_type": car.car_type,
                "is_available": car.is_available,
                "total_rentals": len(car_rentals),
                "expected_return_date": (
                    active_rental.expected_return_date.isoformat() if active_rental else None
                ),
            })

        return {
            "report_type": "occupancy",
            "title": "Звіт по автопарку в розрізі зайнятості",
            "summary": {
                "total_cars": total_cars,
                "available_cars": available_cars,
                "rented_cars": rented_cars,
                "occupancy_rate_percent": occupancy_rate,
            },
            "by_type": list(by_type.values()),
            "cars": cars_details,
        }


class FinancialReport(IReport):
    """Звіт по автомобілях у розрізі фінансових показників."""

    def build(self, cars: list[Car], rentals: list[Rental], fines: list[Fine]) -> dict:
        total_revenue = sum((Decimal(str(r.total_cost)) for r in rentals), Decimal("0.00"))
        total_fines = sum((Decimal(str(f.amount)) for f in fines), Decimal("0.00"))
        active_deposits = sum(
            (Decimal(str(r.deposit_paid)) for r in rentals if r.status == "ACTIVE"),
            Decimal("0.00"),
        )
        total_fleet_value = sum((Decimal(str(c.car_value)) for c in cars), Decimal("0.00"))

        per_car = []
        for car in cars:
            car_rentals = [r for r in rentals if r.car_id == car.id]
            car_rental_ids = {r.id for r in car_rentals}
            car_fines = [f for f in fines if f.rental_id in car_rental_ids]

            revenue = sum((Decimal(str(r.total_cost)) for r in car_rentals), Decimal("0.00"))
            fines_sum = sum((Decimal(str(f.amount)) for f in car_fines), Decimal("0.00"))

            per_car.append({
                "car_id": car.id,
                "name": f"{car.brand} {car.model} ({car.year})",
                "car_type": car.car_type,
                "car_value": float(car.car_value),
                "daily_rate": float(car.daily_rate),
                "rentals_count": len(car_rentals),
                "total_revenue": float(revenue),
                "total_fines": float(fines_sum),
            })

        per_car.sort(key=lambda item: item["total_revenue"], reverse=True)

        return {
            "report_type": "financial",
            "title": "Звіт по фінансових показниках прокату",
            "summary": {
                "total_revenue": float(total_revenue),
                "total_fines": float(total_fines),
                "active_deposits": float(active_deposits),
                "total_fleet_value": float(total_fleet_value),
                "total_rentals": len(rentals),
            },
            "cars": per_car,
        }


class ReportCreator(ABC):
    @abstractmethod
    def create_report(self) -> IReport:
        pass

    def generate(self, cars: list[Car], rentals: list[Rental], fines: list[Fine]) -> dict:
        report = self.create_report()
        return report.build(cars, rentals, fines)


class OccupancyReportCreator(ReportCreator):
    def create_report(self) -> IReport:
        return OccupancyReport()


class FinancialReportCreator(ReportCreator):
    def create_report(self) -> IReport:
        return FinancialReport()
