from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app import models
from app.routers import contacts, categories, todos

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Freelancer CRM API",
    description="A comprehensive CRM API for freelancers",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",      # Local development
        "http://127.0.0.1:3000",      # Local IP
        "http://10.0.0.53:3000",      # Network IP
        "http://0.0.0.0:3000",        # All interfaces
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(contacts.router, prefix="/api/contacts", tags=["contacts"])
app.include_router(categories.router, prefix="/api/categories", tags=["categories"])
app.include_router(todos.router, prefix="/api/todos", tags=["todos"])

@app.get("/")
async def root():
    return {"message": "Freelancer CRM API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
