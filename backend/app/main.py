from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers import cars, clients, rentals, reports
from app.seed import seed_database

Base.metadata.create_all(bind=engine)
seed_database()

app = FastAPI(
    title="Car Rental System API",
    description="REST API системи обліку фінансової діяльності пункту прокату автомобілів",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cars.router)
app.include_router(clients.router)
app.include_router(rentals.router)
app.include_router(reports.router)


@app.get("/api/v1/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": "Car Rental API"}
