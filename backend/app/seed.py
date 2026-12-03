from decimal import Decimal
from app.database import SessionLocal
from app.models.entities import Car, Client


def seed_database():
    db = SessionLocal()
    try:
        if db.query(Car).count() == 0:
            sample_cars = [
                Car(brand="Toyota", model="Camry", car_type="Седан", year=2023, car_value=Decimal("32000"), daily_rate=Decimal("1800"), deposit_amount=Decimal("8000"), is_available=True),
                Car(brand="Volkswagen", model="Golf 8", car_type="Хетчбек", year=2022, car_value=Decimal("24000"), daily_rate=Decimal("1300"), deposit_amount=Decimal("6000"), is_available=True),
                Car(brand="BMW", model="X5", car_type="Кросовер", year=2024, car_value=Decimal("78000"), daily_rate=Decimal("4200"), deposit_amount=Decimal("20000"), is_available=True),
                Car(brand="Audi", model="A6", car_type="Бізнес", year=2023, car_value=Decimal("58000"), daily_rate=Decimal("3400"), deposit_amount=Decimal("15000"), is_available=True),
                Car(brand="Skoda", model="Octavia", car_type="Седан", year=2019, car_value=Decimal("16500"), daily_rate=Decimal("1100"), deposit_amount=Decimal("5000"), is_available=True),
                Car(brand="Hyundai", model="Tucson", car_type="Кросовер", year=2022, car_value=Decimal("29000"), daily_rate=Decimal("1950"), deposit_amount=Decimal("9000"), is_available=True),
                Car(brand="Tesla", model="Model 3", car_type="Електро", year=2024, car_value=Decimal("44000"), daily_rate=Decimal("2900"), deposit_amount=Decimal("14000"), is_available=True),
                Car(brand="Renault", model="Megane", car_type="Хетчбек", year=2018, car_value=Decimal("12500"), daily_rate=Decimal("950"), deposit_amount=Decimal("4500"), is_available=True),
            ]
            db.add_all(sample_cars)

        if db.query(Client).count() == 0:
            sample_clients = [
                Client(full_name="Коваленко Олександр Петрович", address="м. Львів, вул. Бандери, 12", phone="+380671234567"),
                Client(full_name="Мельник Ірина Василівна", address="м. Львів, просп. Свободи, 28", phone="+380509876543"),
            ]
            db.add_all(sample_clients)

        db.commit()
    finally:
        db.close()
