import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from backend.routers import extract, obligations, approve, vault, analytics, email
from backend.services.scheduler_service import SchedulerService
from backend.services.mongodb_service import MongoDBService

scheduler = BackgroundScheduler()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start proactive background scheduler
    scheduler.add_job(SchedulerService.check_deadlines, 'interval', hours=12)
    scheduler.start()
    print("[INFO] Proactive Life Admin Deadline Guardian started.")
    
    # Initialize MongoDB connection
    MongoDBService.get_db()
    
    yield
    scheduler.shutdown()
    print("[INFO] Scheduler shutdown gracefully.")

app = FastAPI(
    title="Life Admin Autopilot Core API",
    description="Asynchronous Python FastAPI Backend for Multimodal Ingestion, Scheduling, HITL Safe Execution, Email Alerts, Vault RAG, and MongoDB Atlas.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(extract.router)
app.include_router(obligations.router)
app.include_router(approve.router)
app.include_router(vault.router)
app.include_router(analytics.router)
app.include_router(email.router)

@app.get("/")
async def root():
    return {
        "status": "online",
        "service": "Life Admin Autopilot Python Core API",
        "version": "1.0.0",
        "docs": "/docs",
        "mongodb": MongoDBService.ping()
    }

@app.get("/api/db/health")
async def mongodb_health():
    return MongoDBService.ping()
