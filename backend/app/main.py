import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import orders, products, users

logger = logging.getLogger("ecommerce-api")

app = FastAPI(title="E-Commerce API", version="2.0.0")


@app.on_event("startup")
def startup() -> None:
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:  # pragma: no cover - keeps deployment alive if DB is temporarily unavailable
        logger.warning("Database startup check failed; continuing without blocking app boot: %s", exc)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.workers\.dev|https://.*\.messyab\.qzz\.io|https://messyab\.qzz\.io|http://localhost:.*|https://localhost:.*",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(users.router)
app.include_router(orders.router)


@app.api_route("/", methods=["GET", "HEAD"], include_in_schema=False)
def health_check():
    return {"status": "online", "message": "E-commerce Backend API"}
