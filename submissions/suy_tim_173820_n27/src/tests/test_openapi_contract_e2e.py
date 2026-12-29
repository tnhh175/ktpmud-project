"""Additional HTTP contract checks with isolated, generated synthetic credentials."""

import secrets

import pytest
from fastapi.testclient import TestClient
from jsonschema import Draft202012Validator

from test_mvp_e2e import (
    _auth_headers,
    _create_user,
    _expect,
    _login,
    _temporary_password,
    temp_pg_dsn,
)
from src.mvp.app import create_app


@pytest.fixture()
def contract_client(temp_pg_dsn, monkeypatch):
    # Use the same disposable database fixture but do not reuse fixed test logins.
    # Both passwords and the app auth secret live only for this fixture instance.
    admin_seed = secrets.token_hex(32)
    doctor_seed = secrets.token_hex(32)
    monkeypatch.setenv("MVP_HOSTED", "0")
    monkeypatch.setenv("MVP_SEED_ADMIN_PASSWORD", admin_seed)
    monkeypatch.setenv("MVP_SEED_DOCTOR_PASSWORD", doctor_seed)
    app = create_app(
        database_url=temp_pg_dsn,
        auth_secret=secrets.token_hex(32),
        mount_web=True,
    )
    with TestClient(app) as client:
        admin = _login(client, "admin_demo", admin_seed)["accessToken"]
        doctor = _login(client, "doctor_demo", doctor_seed)["accessToken"]
        yield client, admin, doctor


def _assert_declared_problem_details(client, method, path_template, response, status):
    """Check status/media/schema against the actual served OpenAPI contract."""
    spec = client.app.openapi()
    declaration = spec["paths"][path_template][method]["responses"][str(status)]
    if "$ref" in declaration:
        prefix = "#/components/responses/"
        assert declaration["$ref"].startswith(prefix)
        declaration = spec["components"]["responses"][declaration["$ref"][len(prefix):]]
    assert response.status_code == status
    assert response.headers["content-type"].split(";", 1)[0] == "application/problem+json"
    schema = declaration["content"]["application/problem+json"]["schema"]
    # Local component references resolve against the same document served by the app.
    Draft202012Validator({**schema, "components": spec["components"]}).validate(response.json())
    assert response.json()["status"] == status
    return response.json()


def test_nurse_auth_lifecycle_matches_contract(contract_client):
    """NVYT can log in, read its own profile, change password, refresh and log out."""
    client, admin, _ = contract_client
    user = _create_user(client, admin, "synthetic.contract.nurse", "nurse")
    temporary = _temporary_password(client, admin, user["id"])
    session = _login(client, user["username"], temporary)
    assert session["user"]["role"] == "nurse"
    current = _expect(client.get("/api/v1/auth/me",
                                  headers=_auth_headers(session["accessToken"])))
    assert current["role"] == "nurse"
    new_password = secrets.token_hex(24)
    changed = _expect(client.post(
        "/api/v1/auth/change-password",
        headers=_auth_headers(session["accessToken"]),
        json={"currentPassword": temporary, "newPassword": new_password},
    ))
    assert changed["role"] == "nurse"
    refreshed = _expect(client.post(
        "/api/v1/auth/refresh", json={"refreshToken": session["refreshToken"]},
    ))
    assert refreshed["user"]["role"] == "nurse"
    response = client.post(
        "/api/v1/auth/logout", headers=_auth_headers(refreshed["accessToken"]),
        json={"refreshToken": refreshed["refreshToken"]},
    )
    assert response.status_code == 204
    revoked = client.get("/api/v1/auth/me",
                         headers=_auth_headers(refreshed["accessToken"]))
    _assert_declared_problem_details(client, "get", "/auth/me", revoked, 401)
    assert _login(client, user["username"], new_password)["user"]["role"] == "nurse"


def test_corrected_422_declarations_match_real_responses(contract_client):
    """Six previously wrong and four incomplete declarations on authenticated routes."""
    client, admin, doctor = contract_client
    good_uuid = "00000000-0000-4000-8000-000000000001"
    bad_uuid = "not-a-uuid"
    cases = (
        ("post", "/admin/form-versions/{versionId}/preview",
         f"/admin/form-versions/{bad_uuid}/preview", admin, {}),
        ("get", "/visits/{visitId}/workflow",
         f"/visits/{bad_uuid}/workflow", doctor, None),
        ("get", "/visits/{visitId}/workflow/{module}/fields",
         f"/visits/{bad_uuid}/workflow/m1/fields", doctor, None),
        ("get", "/visits/{visitId}/workflow/{module}/runs",
         f"/visits/{bad_uuid}/workflow/m1/runs", doctor, None),
        ("get", "/visits/{visitId}/workflow/{module}/runs/{runId}",
         f"/visits/{good_uuid}/workflow/m1/runs/{bad_uuid}", doctor, None),
        ("get", "/visits/{visitId}/workflow/{module}/decisions/{decisionId}",
         f"/visits/{good_uuid}/workflow/m1/decisions/{bad_uuid}", doctor, None),
        ("post", "/patients/record-status/bulk",
         "/patients/record-status/bulk", doctor, {}),
        ("put", "/admin/role-permissions", "/admin/role-permissions", admin, {}),
        ("get", "/admin/patients", "/admin/patients?page=0", admin, None),
        ("post", "/admin/patients/record-status/bulk",
         "/admin/patients/record-status/bulk", admin, {}),
    )
    for method, template, path, token, body in cases:
        kwargs = {"headers": _auth_headers(token)}
        if body is not None:
            kwargs["json"] = body
        response = client.request(method.upper(), "/api/v1" + path, **kwargs)
        problem = _assert_declared_problem_details(client, method, template, response, 422)
        assert problem["code"] == "FIELD_VALIDATION_FAILED", template
        assert problem["errors"], template
