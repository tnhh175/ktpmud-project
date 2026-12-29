"""Start the isolated N27 demo using Docker Compose (local only)."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import secrets
import subprocess

from demo_seed import DemoAPI, DemoError, bootstrap_demo


ROOT = Path(__file__).resolve().parents[1]
PROJECT = "n27-local-" + hashlib.sha256(str(ROOT).encode()).hexdigest()[:12]
PRIVATE_FILE = Path.home() / ".hfcare-n27" / (PROJECT + ".json")
KEYS = (
    "N27_DB_PASSWORD",
    "N27_AUTH_SECRET",
    "N27_CREDENTIAL_KEY",
    "N27_DOCTOR_PASSWORD",
    "N27_ADMIN_PASSWORD",
)
ADDED_KEYS = ("N27_NURSE_PASSWORD", "N27_HMAC_SECRET")
ALL_KEYS = KEYS + ADDED_KEYS


def local_settings(stop: bool):
    if not PRIVATE_FILE.exists():
        if stop:
            raise SystemExit("No local demo configuration found.")
        PRIVATE_FILE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        values = {key: secrets.token_hex(32) for key in ALL_KEYS}
        # Create exclusively; keep generated credentials outside the checkout.
        try:
            fd = os.open(PRIVATE_FILE, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        except FileExistsError:
            pass
        else:
            with os.fdopen(fd, "w", encoding="utf-8") as fp:
                json.dump(values, fp)
    with PRIVATE_FILE.open(encoding="utf-8") as fp:
        values = json.load(fp)
    if not all(isinstance(values.get(k), str) and len(values[k]) >= 32 for k in KEYS):
        raise SystemExit("Local configuration is invalid. Keep the original values for the existing database.")
    # Older local configs must keep their original passwords/keys. Add only new keys.
    if any(key not in values for key in ADDED_KEYS):
        values.update({key: secrets.token_hex(32) for key in ADDED_KEYS if key not in values})
        temporary = PRIVATE_FILE.with_suffix(".tmp-" + secrets.token_hex(6))
        fd = os.open(temporary, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as fp:
            json.dump(values, fp)
        os.replace(temporary, PRIVATE_FILE)
    if not all(isinstance(values.get(k), str) and len(values[k]) >= 32 for k in ALL_KEYS):
        raise SystemExit("Local configuration is invalid. Keep existing values.")
    return values


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stop", action="store_true", help="Stop containers; keep the demo database.")
    args = parser.parse_args()
    try:
        subprocess.run(["docker", "compose", "version"], check=True, cwd=ROOT)
        subprocess.run(["docker", "info"], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)
    except (FileNotFoundError, subprocess.CalledProcessError) as exc:
        raise SystemExit("Install/start Docker Desktop with Docker Compose v2, then retry.") from exc

    values = local_settings(args.stop)
    env = {**os.environ, **{key: values[key] for key in ALL_KEYS if key in values}}
    compose = ["docker", "compose", "--project-name", PROJECT, "-f", str(ROOT / "compose.yaml")]
    action = ["stop"] if args.stop else ["up", "--build", "--detach"]
    subprocess.run(compose + action, cwd=ROOT, env=env, check=True)
    if not args.stop:
        try:
            result = bootstrap_demo(DemoAPI(), values)
        except DemoError as exc:
            raise SystemExit(f"Local demo setup incomplete: {exc}") from None
        print("HFCARE: http://127.0.0.1:8000 (app + DB healthy; all three demo roles verified)")
        print("Synthetic demo visit:", result["status"], "(created)" if result["created"] else "(preserved)")
        print("Local demo credentials, keep private. Do not commit or share this file:")
        print(PRIVATE_FILE)
        print("admin_demo:", values["N27_ADMIN_PASSWORD"])
        print("doctor_demo:", values["N27_DOCTOR_PASSWORD"])
        print("nurse_demo:", values["N27_NURSE_PASSWORD"])
        print("Stop: python scripts/run_demo_docker.py --stop")


if __name__ == "__main__":
    main()
