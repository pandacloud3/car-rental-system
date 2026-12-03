from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.models import entities  
from app.seed import seed_database

Base.metadata.create_all(bind=engine)
seed_database()

app = FastAPI(
    title="Car Rental System API (Варіант 19)",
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


@app.get("/api/v1/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": "Car Rental API"}
