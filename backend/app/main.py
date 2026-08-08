"""Punto de entrada de la aplicación FastAPI."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, projects, subscriptions, tasks, weather, ws
from app.core.config import settings

app = FastAPI(
    title="SaaS Project Management API",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(subscriptions.router)
app.include_router(weather.router)
app.include_router(ws.router)


@app.get("/api/v1/health")
def health_check():
    """Endpoint de salud para verificar que el backend está corriendo."""
    return {"status": "ok", "phase": "2 - backend completo"}
