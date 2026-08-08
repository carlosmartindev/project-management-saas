def test_register_creates_user(client):
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "ana@example.com", "full_name": "Ana Test", "password": "supersecret123"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "ana@example.com"
    assert data["role"] == "user"


def test_register_duplicate_email_fails(client):
    payload = {"email": "dup@example.com", "full_name": "Dup", "password": "supersecret123"}
    client.post("/api/v1/auth/register", json=payload)
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 400


def test_login_success_returns_token(client):
    client.post(
        "/api/v1/auth/register",
        json={"email": "bob@example.com", "full_name": "Bob", "password": "correcthorse1"},
    )
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "bob@example.com", "password": "correcthorse1"},
    )
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_wrong_password_fails(client):
    client.post(
        "/api/v1/auth/register",
        json={"email": "carl@example.com", "full_name": "Carl", "password": "correcthorse1"},
    )
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "carl@example.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401


def test_me_requires_valid_token(client, auth_headers_factory):
    headers = auth_headers_factory("dana@example.com")
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "dana@example.com"


def test_me_without_token_is_rejected(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
