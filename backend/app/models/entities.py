from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
)
from sqlalchemy.orm import relationship
from app.database import Base


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    brand = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    car_type = Column(String(50), nullable=False)  
    year = Column(Integer, nullable=False)
    car_value = Column(Numeric(12, 2), nullable=False)       
    daily_rate = Column(Numeric(10, 2), nullable=False)               
    deposit_amount = Column(Numeric(10, 2), nullable=False)           
    is_available = Column(Boolean, default=True, nullable=False)
    image_url = Column(String(500), nullable=True)

    rentals = relationship("Rental", back_populates="car")


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    address = Column(String(255), nullable=False)
    phone = Column(String(30), nullable=False, unique=True)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    rentals = relationship("Rental", back_populates="client")


class Rental(Base):
    __tablename__ = "rentals"

    id = Column(Integer, primary_key=True, index=True)
    car_id = Column(Integer, ForeignKey("cars.id"), nullable=False)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    issue_date = Column(Date, nullable=False)
    expected_return_date = Column(Date, nullable=False)
    actual_return_date = Column(Date, nullable=True)
    deposit_paid = Column(Numeric(10, 2), nullable=False)
    deposit_returned = Column(Boolean, default=False, nullable=False)
    base_cost = Column(Numeric(10, 2), nullable=False)
    total_cost = Column(Numeric(10, 2), nullable=False)
    status = Column(String(30), default="ACTIVE", nullable=False)  

    car = relationship("Car", back_populates="rentals")
    client = relationship("Client", back_populates="rentals")
    fines = relationship(
        "Fine",
        back_populates="rental",
        cascade="all, delete-orphan",
    )


class Fine(Base):
    __tablename__ = "fines"

    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(
        Integer,
        ForeignKey("rentals.id", ondelete="CASCADE"),
        nullable=False,
    )
    reason = Column(String(255), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)

    rental = relationship("Rental", back_populates="fines")
