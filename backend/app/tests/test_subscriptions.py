def test_subscribe_with_success_card_activates_plan(client, auth_headers_factory):
    headers = auth_headers_factory("carla@example.com")
    response = client.post(
        "/api/v1/subscriptions/subscribe",
        json={
            "plan": "monthly",
            "card_number": "4242424242424242",
            "card_expiry": "12/30",
            "card_cvc": "123",
        },
        headers=headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "active"
    assert data["plan"] == "monthly"
    assert data["start_date"] is not None
    assert data["end_date"] is not None


def test_subscribe_with_declined_card_is_rejected(client, auth_headers_factory):
    headers = auth_headers_factory("dana@example.com")
    response = client.post(
        "/api/v1/subscriptions/subscribe",
        json={
            "plan": "monthly",
            "card_number": "4000000000000002",
            "card_expiry": "12/30",
            "card_cvc": "123",
        },
        headers=headers,
    )
    assert response.status_code == 402


def test_annual_plan_sets_a_longer_end_date_than_monthly(client, auth_headers_factory):
    headers_monthly = auth_headers_factory("erick@example.com")
    headers_annual = auth_headers_factory("fabi@example.com")

    monthly = client.post(
        "/api/v1/subscriptions/subscribe",
        json={
            "plan": "monthly",
            "card_number": "4242424242424242",
            "card_expiry": "12/30",
            "card_cvc": "123",
        },
        headers=headers_monthly,
    ).json()
    annual = client.post(
        "/api/v1/subscriptions/subscribe",
        json={
            "plan": "annual",
            "card_number": "4242424242424242",
            "card_expiry": "12/30",
            "card_cvc": "123",
        },
        headers=headers_annual,
    ).json()

    assert annual["end_date"] > monthly["end_date"]


def test_cancel_subscription(client, subscribed_headers_factory):
    headers = subscribed_headers_factory("gina@example.com")
    response = client.post("/api/v1/subscriptions/cancel", headers=headers)
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"


def test_mock_expire_blocks_project_creation_afterwards(client, subscribed_headers_factory):
    headers = subscribed_headers_factory("hugo@example.com")

    expire_response = client.post("/api/v1/subscriptions/mock-expire", headers=headers)
    assert expire_response.status_code == 200
    assert expire_response.json()["status"] == "expired"

    blocked = client.post(
        "/api/v1/projects", json={"name": "Debe fallar"}, headers=headers
    )
    assert blocked.status_code == 402


def test_project_creation_requires_active_subscription(client, auth_headers_factory):
    headers = auth_headers_factory("ines@example.com")  # sin suscripción
    response = client.post("/api/v1/projects", json={"name": "Proyecto sin plan"}, headers=headers)
    assert response.status_code == 402
