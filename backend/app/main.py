from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="E-Commerce API", version="1.0.0")

# Allow requests from your future frontend domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "online", "message": "E-commerce Backend API"}

@app.get("/api/products")
def list_products():
    # Example structured schema for products with variants
    return [
        {
            "id": "prod_101",
            "name": "Minimalist Organic Cotton Hoodie",
            "category": "Apparel",
            "variants": [
                {"sku": "HD-BLK-M", "color": "Black", "size": "M", "price": 49.99, "stock": 15},
                {"sku": "HD-BLK-L", "color": "Black", "size": "L", "price": 49.99, "stock": 8},
                {"sku": "HD-GRY-M", "color": "Grey", "size": "M", "price": 49.99, "stock": 20}
            ]
        }
    ]