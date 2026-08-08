def test_create_project_requires_subscription(client, auth_headers_factory):
    headers = auth_headers_factory("juan@example.com")
    response = client.post("/api/v1/projects", json={"name": "Sin plan"}, headers=headers)
    assert response.status_code == 402


def test_create_and_list_projects(client, subscribed_headers_factory):
    headers = subscribed_headers_factory("karla@example.com")

    create = client.post(
        "/api/v1/projects",
        json={"name": "Website Redesign", "description": "Rediseño completo"},
        headers=headers,
    )
    assert create.status_code == 201
    assert create.json()["progress"] == 0.0

    listing = client.get("/api/v1/projects", headers=headers)
    assert listing.status_code == 200
    assert len(listing.json()) == 1


def test_only_owner_can_update_project(client, subscribed_headers_factory):
    owner_headers = subscribed_headers_factory("luis@example.com")
    other_headers = subscribed_headers_factory("marta@example.com")

    project = client.post(
        "/api/v1/projects", json={"name": "Proyecto de Luis"}, headers=owner_headers
    ).json()

    response = client.put(
        f"/api/v1/projects/{project['id']}",
        json={"name": "Intento de Marta"},
        headers=other_headers,
    )
    assert response.status_code == 403


def test_task_progress_calculation(client, subscribed_headers_factory):
    headers = subscribed_headers_factory("nadia@example.com")

    project = client.post(
        "/api/v1/projects", json={"name": "App Móvil"}, headers=headers
    ).json()
    project_id = project["id"]

    task_1 = client.post(
        f"/api/v1/projects/{project_id}/tasks", json={"title": "Wireframes"}, headers=headers
    ).json()
    client.post(
        f"/api/v1/projects/{project_id}/tasks", json={"title": "Deploy"}, headers=headers
    )

    update = client.put(
        f"/api/v1/projects/{project_id}/tasks/{task_1['id']}",
        json={"status": "done"},
        headers=headers,
    )
    assert update.status_code == 200
    assert update.json()["status"] == "done"

    project_after = client.get(f"/api/v1/projects/{project_id}", headers=headers)
    assert project_after.json()["progress"] == 50.0


def test_non_member_cannot_see_project(client, subscribed_headers_factory):
    owner_headers = subscribed_headers_factory("oscar@example.com")
    outsider_headers = subscribed_headers_factory("paula@example.com")

    project = client.post(
        "/api/v1/projects", json={"name": "Privado"}, headers=owner_headers
    ).json()

    response = client.get(f"/api/v1/projects/{project['id']}", headers=outsider_headers)
    assert response.status_code == 403


def test_add_member_grants_access(client, subscribed_headers_factory):
    owner_headers = subscribed_headers_factory("quique@example.com")
    member_headers = subscribed_headers_factory("rosa@example.com")

    project = client.post(
        "/api/v1/projects", json={"name": "Colaborativo"}, headers=owner_headers
    ).json()

    add_response = client.post(
        f"/api/v1/projects/{project['id']}/members",
        json={"user_email": "rosa@example.com"},
        headers=owner_headers,
    )
    assert add_response.status_code == 200

    view_response = client.get(f"/api/v1/projects/{project['id']}", headers=member_headers)
    assert view_response.status_code == 200
