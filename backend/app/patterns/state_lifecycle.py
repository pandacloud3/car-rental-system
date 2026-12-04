from abc import ABC, abstractmethod
from app.models.entities import Rental


class IRentalStatus(ABC):
    status_code: str

    @abstractmethod
    def process_return(self, rental: Rental, has_fines: bool) -> "IRentalStatus":
        pass

    @abstractmethod
    def can_refund_deposit(self) -> bool:
        pass


class ActiveRental(IRentalStatus):
    status_code = "ACTIVE"

    def process_return(self, rental: Rental, has_fines: bool) -> IRentalStatus:
        if has_fines:
            new_state: IRentalStatus = ReturnedWithFine()
            rental.status = new_state.status_code
            rental.deposit_returned = new_state.can_refund_deposit()
            return new_state

        new_state = CompletedRental()
        rental.status = new_state.status_code
        rental.deposit_returned = new_state.can_refund_deposit()
        return new_state

    def can_refund_deposit(self) -> bool:
        return False


class CompletedRental(IRentalStatus):
    status_code = "COMPLETED"

    def process_return(self, rental: Rental, has_fines: bool) -> IRentalStatus:
        raise ValueError("Угоду прокату вже успішно завершено.")

    def can_refund_deposit(self) -> bool:
        return True


class ReturnedWithFine(IRentalStatus):
    status_code = "RETURNED_WITH_FINE"

    def process_return(self, rental: Rental, has_fines: bool) -> IRentalStatus:
        raise ValueError("Угоду прокату вже закрито зі штрафом.")

    def can_refund_deposit(self) -> bool:
        return False


def get_rental_state(status: str) -> IRentalStatus:
    states: dict[str, IRentalStatus] = {
        "ACTIVE": ActiveRental(),
        "COMPLETED": CompletedRental(),
        "RETURNED_WITH_FINE": ReturnedWithFine(),
    }
    if status not in states:
        raise ValueError(f"Невідомий статус угоди: {status}")
    return states[status]
