"""Display version labels and the independently inherited form data contract."""
import re
from typing import Literal


VERSION_LABEL_PATTERN = r"^v[1-9][0-9]{0,8}[.](0|[1-9][0-9]{0,8})$"
FormContract = Literal["legacy", "v1.2", "v2"]


def form_contract(label: str | None, overrides: dict | None = None) -> FormContract:
    contract = (overrides or {}).get("_formContract")
    if contract in ("legacy", "v1.2", "v2"):
        return contract
    if label == "v1.2":
        return "v1.2"
    if label and re.fullmatch(r"v2[.][0-9]+", label):
        return "v2"
    return "legacy"


def form_row_contract(row: dict) -> FormContract:
    return form_contract(row["version_label"], row.get("definition_overrides"))


def read_form_contract(conn, version_id) -> FormContract:
    row = conn.execute(
        "SELECT version_label, definition_overrides FROM form_version WHERE id=%s",
        (str(version_id),),
    ).fetchone()
    return form_row_contract(row)


def frozen_form_contract(form: dict) -> FormContract:
    return form_contract(form.get("versionLabel"), {"_formContract": form.get("formContract")})
