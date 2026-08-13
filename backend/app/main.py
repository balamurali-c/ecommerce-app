from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import orders, products, users

app = FastAPI(title="E-Commerce API", version="2.0.0")


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(users.router)
app.include_router(orders.router)


@app.get("/")
def health_check():
    return {"status": "online", "message": "E-commerce Backend API"}
