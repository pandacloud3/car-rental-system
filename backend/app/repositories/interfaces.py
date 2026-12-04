from abc import ABC, abstractmethod
from typing import Optional
from app.models.entities import Car, Client, Rental


class ICarRepository(ABC):
    @abstractmethod
    def get_all(
        self,
        car_type: Optional[str] = None,
        brand: Optional[str] = None,
        available: Optional[bool] = None,
        sort_by: Optional[str] = None,
    ) -> list[Car]:
        pass

    @abstractmethod
    def get_by_id(self, car_id: int) -> Optional[Car]:
        pass

    @abstractmethod
    def save(self, car: Car) -> Car:
        pass

    @abstractmethod
    def delete(self, car_id: int) -> bool:
        pass


class IClientRepository(ABC):
    @abstractmethod
    def get_all(self) -> list[Client]:
        pass

    @abstractmethod
    def get_by_id(self, client_id: int) -> Optional[Client]:
        pass

    @abstractmethod
    def get_by_phone(self, phone: str) -> Optional[Client]:
        pass

    @abstractmethod
    def save(self, client: Client) -> Client:
        pass


class IRentalRepository(ABC):
    @abstractmethod
    def get_all(self) -> list[Rental]:
        pass

    @abstractmethod
    def get_by_id(self, rental_id: int) -> Optional[Rental]:
        pass

    @abstractmethod
    def get_by_client(self, client_id: int) -> list[Rental]:
        pass

    @abstractmethod
    def save(self, rental: Rental) -> Rental:
        pass
