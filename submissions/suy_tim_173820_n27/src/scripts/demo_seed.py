"""Local-only synthetic demo setup via the same HTTP API the web uses."""
from __future__ import annotations

from datetime import datetime, timezone
import json
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, build_opener, ProxyHandler

DEMO_NAME = "SYNTHETIC HFCARE N27 DEMO"
NURSE_USERNAME = "nurse_demo"
INTAKE_VITALS = {
    "chieu_cao_cm": 160,
    "can_nang_kg": 64,
    "huyet_ap_tam_thu": 120,
    "huyet_ap_tam_truong": 80,
    "mach": 75,
}


class DemoError(RuntimeError):
    pass


class DemoAPI:
    def __init__(self, port=8000):
        self.root = f"http://127.0.0.1:{port}/api/v1"
        self.opener = build_opener(ProxyHandler({}))

    def request(self, method, path, token=None, data=None, if_match=None, expected=(200,)):
        headers = {"Accept": "application/json"}
        if data is not None:
            headers["Content-Type"] = "application/json"
        if token:
            headers["Authorization"] = f"Bearer {token}"
        if if_match is not None:
            headers["If-Match"] = f'"{if_match}"'
        request = Request(
            self.root + path, headers=headers, method=method,
            data=json.dumps(data).encode("utf-8") if data is not None else None,
        )
        try:
            with self.opener.open(request, timeout=10) as response:
                status, raw = response.status, response.read()
        except HTTPError as exc:
            status, raw = exc.code, b""
        except (OSError, URLError) as exc:
            raise DemoError("Cannot connect to the loopback demo API.") from None
        if status not in expected:
            # Do not log response bodies, credentials, tokens or clinical data.
            raise DemoError(f"{method} {path.split('?')[0]} returned HTTP {status}.")
        return status, json.loads(raw) if raw else None

    def await_health(self, timeout=120):
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            try:
                status, body = self.request("GET", "/health")
                if status == 200 and body == {"status": "ok", "persistence": "postgres"}:
                    return
            except DemoError:
                pass
            time.sleep(2)
        raise DemoError("The app/database did not become healthy. Inspect local Docker logs privately.")

    def login(self, username, password, role, allow_invalid=False):
        status, body = self.request(
            "POST", "/auth/login", data={"username": username, "password": password},
            expected=(200, 401) if allow_invalid else (200,),
        )
        if status == 401:
            return None
        if body["user"]["role"] != role or body["user"]["username"] != username:
            raise DemoError("Unexpected demo account role; no credentials have been changed.")
        return body["accessToken"]

    def get(self, path, token):
        return self.request("GET", path, token=token)[1]

    def post(self, path, token, data=None, expected=(200,)):
        return self.request("POST", path, token=token, data=data, expected=expected)[1]


def bootstrap_demo(api: DemoAPI, values: dict) -> dict:
    """Create once; never overwrite a user's existing visit or reset their password."""
    api.await_health()
    admin = api.login("admin_demo", values["N27_ADMIN_PASSWORD"], "admin")
    doctor = api.login("doctor_demo", values["N27_DOCTOR_PASSWORD"], "doctor")
    nurse = api.login(NURSE_USERNAME, values["N27_NURSE_PASSWORD"], "nurse", allow_invalid=True)
    if nurse is None:
        users = api.get("/admin/users?" + urlencode({"q": NURSE_USERNAME}), admin)["items"]
        existing = next((u for u in users if u["username"] == NURSE_USERNAME), None)
        if existing is None:
            existing = api.post(
                "/admin/users", admin,
                {"username": NURSE_USERNAME, "fullName": "SYNTHETIC N27 NVYT",
                 "role": "nurse", "reason": "Local synthetic demo only"},
                expected=(201,),
            )["user"]
        if existing["role"] != "nurse" or not existing["isActive"]:
            raise DemoError("Demo nurse account has an unexpected role or status; no reset attempted.")
        temporary = api.get(f"/admin/users/{existing['id']}/temporary-password", admin)["temporaryPassword"]
        if not temporary:
            raise DemoError("Existing demo nurse password differs. Recover it as admin locally; no reset attempted.")
        # The temporary credential is used only in memory and rotated, never printed.
        temp_token = api.login(NURSE_USERNAME, temporary, "nurse")
        api.post(
            "/auth/change-password", temp_token,
            {"currentPassword": temporary, "newPassword": values["N27_NURSE_PASSWORD"]},
        )
        nurse = api.login(NURSE_USERNAME, values["N27_NURSE_PASSWORD"], "nurse")
        api.request("POST", "/auth/logout", token=temp_token, expected=(204,))
    query = urlencode({"q": DEMO_NAME, "pageSize": 100})
    matches = [x for x in api.get("/patients?" + query, nurse)["items"]
               if x["patient"]["fullName"] == DEMO_NAME]
    if len(matches) > 1:
        raise DemoError("More than one synthetic demo patient exists; no changes applied to those patients.")
    if matches:
        patient = matches[0]["patient"]
    else:
        patient = api.post(
            "/patients", nurse,
            {"fullName": DEMO_NAME, "sex": "female", "birthDate": "1955-06-15"},
            expected=(201,),
        )
    patient_id = patient["id"]
    visits = api.get(f"/patients/{patient_id}/visits", nurse)["items"]
    created = not visits
    if created:
        visit = api.post(
            f"/patients/{patient_id}/visits", nurse,
            {"visitDate": datetime.now(timezone.utc).isoformat()}, expected=(201,),
        )
        path = f"/visits/{visit['id']}"
        api.request(
            "PUT", path + "/draft", token=nurse, if_match=visit["rowVersion"],
            data={"values": [{"fieldCode": code, "valueNum": value}
                             for code, value in INTAKE_VITALS.items()]},
        )
        visit = api.post(path + "/submit", nurse)
        if visit["status"] != "waiting":
            raise DemoError("New synthetic intake did not enter the waiting queue.")
        queue = api.get("/visit-queue?pageSize=100", doctor)["items"]
        if not any(v["visitId"] == visit["id"] for v in queue):
            raise DemoError("The new synthetic waiting visit was not visible to the doctor.")
    else:
        # Preserve the demo's progress, including claimed/confirmed visits.
        visit = visits[0]
    # Read endpoints as each role (without exposing response contents).
    api.get("/admin/users", admin)
    api.get("/patients?" + query, nurse)
    api.get("/visit-queue", doctor)
    for token in (nurse, doctor, admin):
        api.request("POST", "/auth/logout", token=token, expected=(204,))
    return {"created": created, "status": visit["status"]}
