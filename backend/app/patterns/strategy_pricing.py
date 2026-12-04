from abc import ABC, abstractmethod
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from app.models.entities import Car


class IPricing(ABC):
    @property
    @abstractmethod
    def name(self) -> str:
        pass

    @abstractmethod
    def calculate(self, car: Car, days: int) -> Decimal:
        pass


class StandardPricing(IPricing):
    @property
    def name(self) -> str:
        return "Стандартний тариф"

    def calculate(self, car: Car, days: int) -> Decimal:
        total = Decimal(str(car.daily_rate)) * Decimal(days)
        return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class LongTermPricing(IPricing):
    """Знижка 15% при оренді від 7 днів."""

    @property
    def name(self) -> str:
        return "Тривалий прокат (-15% від 7 днів)"

    def calculate(self, car: Car, days: int) -> Decimal:
        base = Decimal(str(car.daily_rate)) * Decimal(days)
        discounted = base * Decimal("0.85")
        return discounted.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class YearAdjustedPricing(IPricing):
    """Коефіцієнт за віком авто: -10% для авто старше 5 років."""

    @property
    def name(self) -> str:
        return "Тариф з урахуванням року випуску (-10%)"

    def calculate(self, car: Car, days: int) -> Decimal:
        base = Decimal(str(car.daily_rate)) * Decimal(days)
        adjusted = base * Decimal("0.90")
        return adjusted.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def select_pricing(car: Car, days: int) -> IPricing:
    current_year = date.today().year
    if days >= 7:
        return LongTermPricing()
    if current_year - car.year > 5:
        return YearAdjustedPricing()
    return StandardPricing()
