"""Behavioral unit tests for bundled synthetic rules, not clinical validation."""

from copy import deepcopy

import pytest

from src.mvp.his_v2.calculations import derive, egfr_2021, number
from src.mvp.workflow_mock import condition, is_v2_snapshot, recent_v2_evidence, run_module


@pytest.mark.parametrize(
    ("rule", "data", "expected"),
    [
        ({"path": "x", "op": "eq", "value": False}, {"x": 0}, False),
        ({"path": "x", "op": "eq", "value": 0}, {"x": 0.0}, True),
        ({"path": "x", "op": "gt", "value": 0}, {"x": True}, False),
        ({"path": "x", "op": "gt", "value": 0}, {}, False),
        ({"path": "x", "op": "missing_or_null"}, {"x": None}, True),
        ({"path": "x", "op": "nonempty"}, {"x": []}, False),
        ({"path": "x", "op": "in", "value": [0, 2]}, {"x": False}, False),
        ({"all": [{"path": "x", "op": "gte", "value": 0},
                  {"any": [{"path": "x", "op": "eq", "value": 0},
                           {"path": "x", "op": "lt", "value": 0}]}]},
         {"x": 0}, True),
    ],
)
def test_rule_conditions_preserve_value_types_and_missing_state(rule, data, expected):
    assert condition(rule, data) is expected


def test_derived_answers_distinguish_unknown_from_explicit_zero_false_and_empty():
    missing = derive({})
    explicit = derive({"medications": {"value_state": "answered", "value": []}})
    assert missing["so_luong_thuoc_dong_thoi"] == {"value_state": "unknown", "value": None}
    assert missing["co_da_thuoc"] == {"value_state": "unknown", "value": None}
    assert explicit["so_luong_thuoc_dong_thoi"] == {"value_state": "answered", "value": 0}
    assert explicit["co_da_thuoc"] == {"value_state": "answered", "value": False}
    assert explicit["nhom_thuoc_tu_dong"] == {"value_state": "answered", "value": []}
    assert number(0) == 0
    assert number(False) is None
    assert number("NaN") is None


def test_calculation_units_agree_and_unsupported_input_stays_unknown():
    # A mathematical unit-conversion invariant, not an assessment of a patient.
    converted = egfr_2021(88.4, 55, "male", "umol/L")
    direct = egfr_2021(1.0, 55, "male", "mg/dL")
    assert direct is not None and direct == converted
    assert egfr_2021(None, 55, "male", "mg/dL") is None
    assert egfr_2021(1.0, 55, "male", "unknown-unit") is None


def test_snapshot_mapping_selects_explicit_version_before_legacy_label():
    assert is_v2_snapshot({"mappingVersion": "hf-map/2.0", "formVersionLabel": "v1.2"})
    assert not is_v2_snapshot({"mappingVersion": "hf-map/1.1-test", "formVersionLabel": "v2.1"})
    assert is_v2_snapshot({"formVersionLabel": "v2.1"})
    assert not is_v2_snapshot({"formVersionLabel": "v1.2"})


def _observation(identifier, timestamp, *, state="answered", value=50, unit="%"):
    return {
        "id": f"synthetic-{identifier}",
        "fieldCode": "cls_lvef",
        "answer": {"value_state": state, "value": value, "unit": unit, "measuredAt": timestamp},
    }


def test_observation_recency_and_schema_exclude_invalid_future_or_old_results():
    visit_time = "2026-12-29T12:00:00Z"
    edge = _observation("edge", "2026-11-29T12:00:00Z")
    recent = _observation("recent", "2026-12-28T16:00:00Z")
    old = _observation("old", "2026-11-29T11:59:59Z")
    future = _observation("future", "2026-12-30T12:00:00Z")
    wrong_unit = _observation("unit", "2026-12-29T11:00:00Z", unit="kg")
    unknown = _observation("unknown", "2026-12-29T11:30:00Z", state="unknown", value=None)
    assert recent_v2_evidence([edge], visit_time)["sieu_am_tim"]["id"] == edge["id"]
    assert recent_v2_evidence([old, future, wrong_unit, unknown], visit_time) == {}
    found = recent_v2_evidence([recent, old, edge, future, wrong_unit, unknown], visit_time)
    assert found["sieu_am_tim"]["id"] == recent["id"]
    assert found["sieu_am_tim"]["observationIds"] == [recent["id"]]


@pytest.mark.parametrize("module", ("M1", "M2", "M3", "M4"))
def test_mock_is_deterministic_nonclinical_and_ignores_unknown_values(module):
    snapshot = {
        "mappingVersion": "hf-map/2.0",
        "formVersionLabel": "v2.1",
        "fields": {"spo2": {"value_state": "unknown", "value": 1}},
        "visitTime": "2026-12-29T12:00:00Z",
        "effective_m1": {},
        "effective_m2": {},
        "observations": [],
    }
    original = deepcopy(snapshot)
    clean = deepcopy(snapshot)
    clean["fields"]["spo2"]["value"] = None
    first = run_module(module, snapshot)
    assert first == run_module(module, snapshot) == run_module(module, clean)
    assert snapshot == original
    output, _ = first
    assert output["clinicalUse"] is False
    assert output["rulesVersion"] == "mock-2.0"
    assert output["dataGaps"]
    if module == "M1":
        assert output["xac_suat_suy_tim"]["xac_suat"] is None
    elif module == "M3":
        assert output["don_thuoc_de_xuat"]["items"] == []
    elif module == "M4":
        assert output["auto_change_medication"] is False
