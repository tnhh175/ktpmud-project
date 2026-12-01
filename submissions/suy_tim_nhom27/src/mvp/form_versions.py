"""Version labels that share the v2 form data contract."""
import re


V2_FORM_LABEL_PATTERN = r"^v2[.][0-9]+$"


def is_v2_form(label: str | None) -> bool:
    return label is not None and re.fullmatch(V2_FORM_LABEL_PATTERN, label) is not None


def supports_workflow(label: str | None) -> bool:
    return label == "v1.2" or is_v2_form(label)
