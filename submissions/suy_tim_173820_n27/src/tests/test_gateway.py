"""Check the submitted web API against its OpenAPI document and SQL files."""

from pathlib import Path

from fastapi.testclient import TestClient
from openapi_spec_validator import validate
from openapi_spec_validator.readers import read_from_filename
from pglast import parse_sql

from src.mvp import app as mvp_app


def test_health_reports_database_unavailable(monkeypatch):
    monkeypatch.setattr(mvp_app, "check_pool", lambda pool: False)
    client = TestClient(mvp_app.create_app())

    response = client.get("/api/v1/health")
    assert response.status_code == 503
    assert response.json()["code"] == "DATABASE_UNAVAILABLE"


def test_documented_origin_and_explicit_dev_server_cors_preflight():
    client = TestClient(mvp_app.create_app())
    assert client.get("/", headers={"host": "127.0.0.1:8000"}).status_code == 200
    response = client.options(
        "/api/v1/auth/login",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:5173"
    # INT01 from the 08/12 test report: workflow POST uses idempotency headers.
    workflow = client.options(
        "/api/v1/visits/00000000-0000-4000-8000-000000000001/workflow/m1/runs",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type,if-match,idempotency-key",
        },
    )
    assert workflow.status_code == 200
    assert "idempotency-key" in workflow.headers["access-control-allow-headers"].lower()
    rejected = client.options(
        "/api/v1/auth/login",
        headers={
            "Origin": "https://untrusted.example",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert rejected.status_code == 400
    assert "access-control-allow-origin" not in rejected.headers


def test_contract_and_sql():
    root = Path(__file__).resolve().parents[1]
    spec, uri = read_from_filename(str(root / "api/openapi.yaml"))
    app = mvp_app.create_app(mount_web=False)
    assert app.openapi() == spec
    validate(spec, base_uri=uri)

    methods = {"GET", "POST", "PUT", "PATCH", "DELETE"}
    expected = {
        (method.upper(), path if path.startswith("/api/v1/") else f"/api/v1{path}"): operation["operationId"]
        for path, entry in spec["paths"].items()
        for method, operation in entry.items()
        if method.upper() in methods and "operationId" in operation
    }
    actual = {}
    for entry in app.routes:
        router = getattr(entry, "original_router", None)
        for route in router.routes if router is not None else (entry,):
            operation_id = getattr(route, "operation_id", None)
            if operation_id:
                for method in route.methods & methods:
                    actual[method, route.path] = operation_id
    assert actual == expected

    parse_sql((root / "database/init.sql").read_text(encoding="utf-8"))


def test_declared_422_contract_and_supported_auth_roles():
    """Every declared 422 uses the real global ProblemDetails response format."""
    spec = mvp_app.create_app(mount_web=False).openapi()
    checked = 0
    for path, entry in spec["paths"].items():
        for method in ("get", "post", "put", "patch", "delete"):
            operation = entry.get(method, {})
            response = operation.get("responses", {}).get("422")
            if response is None:
                continue
            if "$ref" in response:
                prefix = "#/components/responses/"
                assert response["$ref"].startswith(prefix)
                response = spec["components"]["responses"][response["$ref"][len(prefix):]]
            content = response.get("content", {})
            assert set(content) == {"application/problem+json"}, (method, path)
            schema = content["application/problem+json"]["schema"]
            assert schema.get("$ref") in {
                "#/components/schemas/ProblemDetails",
                "#/components/schemas/ProblemDetailsModel",
            }, (method, path)
            checked += 1
    assert checked > 0

    for method, path in (
        ("post", "/auth/login"),
        ("post", "/auth/refresh"),
        ("post", "/auth/change-password"),
        ("post", "/auth/logout"),
        ("get", "/auth/me"),
    ):
        operation = spec["paths"][path][method]
        assert set(operation["x-allowed-roles"]) == {"admin", "doctor", "nurse"}
        if path in ("/auth/login", "/auth/refresh"):
            assert operation["security"] == []
        else:
            assert operation.get("security", spec["security"]) == [{"bearerAuth": []}]
