import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def auth_headers_factory(client):
    """Registra un usuario, hace login y devuelve headers listos para usar."""

    def _make(email: str = "user@example.com", password: str = "supersecret123"):
        client.post(
            "/api/v1/auth/register",
            json={"email": email, "full_name": "Test User", "password": password},
        )
        login = client.post(
            "/api/v1/auth/login", data={"username": email, "password": password}
        )
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    return _make


@pytest.fixture()
def subscribed_headers_factory(client, auth_headers_factory):
    """Igual que auth_headers_factory, pero además suscribe al usuario con la tarjeta de éxito."""

    def _make(email: str = "pro_user@example.com", password: str = "supersecret123"):
        headers = auth_headers_factory(email, password)
        client.post(
            "/api/v1/subscriptions/subscribe",
            json={
                "plan": "monthly",
                "card_number": "4242424242424242",
                "card_expiry": "12/30",
                "card_cvc": "123",
            },
            headers=headers,
        )
        return headers

    return _make
