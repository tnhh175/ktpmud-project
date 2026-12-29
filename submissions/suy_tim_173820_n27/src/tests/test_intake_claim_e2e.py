"""Concurrent claim and withdraw checks for the isolated synthetic intake workflow."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from test_openapi_contract_e2e import contract_client
from test_mvp_e2e import (
    INTAKE_VITALS,
    _auth_headers,
    _create_patient,
    _create_user,
    _create_visit,
    _draft,
    _expect,
    _login,
    _temporary_password,
    temp_pg_dsn,
)


def _role_token(client, admin, name, role):
    user = _create_user(client, admin, name, role)
    credential = _temporary_password(client, admin, user["id"])
    return _login(client, user["username"], credential)["accessToken"]


def test_withdraw_and_competing_doctors_claim_same_visit(contract_client):
    client, admin, doctor1 = contract_client
    nurse = _role_token(client, admin, "synthetic.claim.nurse", "nurse")
    doctor2 = _role_token(client, admin, "synthetic.claim.other", "doctor")
    patient = _create_patient(client, nurse, "SYNTHETIC claim workflow")
    visit = _create_visit(client, nurse, patient["id"])
    path = f"/api/v1/visits/{visit['id']}"
    intake = [{"fieldCode": key, "valueNum": value} for key, value in INTAKE_VITALS.items()]
    _expect(_draft(client, nurse, visit, values=intake))
    submitted = _expect(client.post(f"{path}/submit", headers=_auth_headers(nurse)))
    assert submitted["status"] == "waiting"
    withdrawn = _expect(client.post(f"{path}/withdraw", headers=_auth_headers(nurse)))
    assert withdrawn["status"] == "intake"
    queue = _expect(client.get("/api/v1/visit-queue", headers=_auth_headers(doctor1)))
    assert all(row["visitId"] != visit["id"] for row in queue["items"])
    submitted_again = _expect(client.post(f"{path}/submit", headers=_auth_headers(nurse)))
    assert submitted_again["status"] == "waiting"

    # Release two distinct authenticated clients' requests together. Database
    # scheduling may serialize them; the invariant is exactly one successful claim.
    ready = Barrier(2, timeout=10)

    def claim(token):
        ready.wait()
        response = client.post(f"{path}/claim", headers=_auth_headers(token))
        return token, response

    with ThreadPoolExecutor(max_workers=2) as pool:
        first = pool.submit(claim, doctor1)
        second = pool.submit(claim, doctor2)
        results = [first.result(timeout=30), second.result(timeout=30)]

    assert sorted(response.status_code for _, response in results) == [200, 409]
    winner, claimed = next((token, response) for token, response in results if response.status_code == 200)
    loser, denied = next((token, response) for token, response in results if response.status_code == 409)
    assert claimed.json()["status"] == "in_progress"
    assert denied.json()["code"] == "VISIT_ALREADY_CLAIMED"
    assert _expect(client.get(path, headers=_auth_headers(winner)))["visit"]["status"] == "in_progress"
    assert client.get(path, headers=_auth_headers(loser)).status_code == 403
    rejected = client.post(f"{path}/withdraw", headers=_auth_headers(nurse))
    assert rejected.status_code == 403
    assert rejected.json()["code"] == "VISIT_LOCKED_BY_OTHER_DOCTOR"
    queue = _expect(client.get("/api/v1/visit-queue", headers=_auth_headers(doctor1)))
    assert all(row["visitId"] != visit["id"] for row in queue["items"])
