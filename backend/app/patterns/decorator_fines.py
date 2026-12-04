from abc import ABC, abstractmethod
from decimal import Decimal, ROUND_HALF_UP


class IRentalCost(ABC):
    @abstractmethod
    def get_total(self) -> Decimal:
        pass

    @abstractmethod
    def get_breakdown(self) -> list[dict]:
        pass


class BaseRentalCost(IRentalCost):
    def __init__(self, base_amount: Decimal):
        self._base_amount = Decimal(str(base_amount)).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )

    def get_total(self) -> Decimal:
        return self._base_amount

    def get_breakdown(self) -> list[dict]:
        return [{"reason": "Базова вартість прокату", "amount": self._base_amount, "is_fine": False}]


class RentalCostModifier(IRentalCost, ABC):
    def __init__(self, wrapped: IRentalCost):
        self._wrapped = wrapped

    def get_total(self) -> Decimal:
        return self._wrapped.get_total()

    def get_breakdown(self) -> list[dict]:
        return self._wrapped.get_breakdown()


class DamageFineCharge(RentalCostModifier):
    def __init__(self, wrapped: IRentalCost, damage_fee: Decimal, reason: str):
        super().__init__(wrapped)
        self._damage_fee = Decimal(str(damage_fee)).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        self._reason = reason or "Повернення авто в неналежному вигляді"

    def get_total(self) -> Decimal:
        return self._wrapped.get_total() + self._damage_fee

    def get_breakdown(self) -> list[dict]:
        items = list(self._wrapped.get_breakdown())
        items.append({"reason": self._reason, "amount": self._damage_fee, "is_fine": True})
        return items


class LateReturnFineCharge(RentalCostModifier):
    def __init__(self, wrapped: IRentalCost, overdue_days: int, daily_penalty: Decimal):
        super().__init__(wrapped)
        self._overdue_days = overdue_days
        self._penalty = (Decimal(overdue_days) * Decimal(str(daily_penalty))).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )

    def get_total(self) -> Decimal:
        return self._wrapped.get_total() + self._penalty

    def get_breakdown(self) -> list[dict]:
        items = list(self._wrapped.get_breakdown())
        items.append({
            "reason": f"Прострочення повернення ({self._overdue_days} дн.)",
            "amount": self._penalty,
            "is_fine": True,
        })
        return items
