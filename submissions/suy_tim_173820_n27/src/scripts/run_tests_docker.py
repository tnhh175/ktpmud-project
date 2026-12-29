"""Run the submitted Python tests against a disposable PostgreSQL Compose project."""
from pathlib import Path
import os
import secrets
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def main():
    # Never attach to the demo project, and don't take a DB password from the environment.
    project = "n27-qa-" + secrets.token_hex(6)
    compose = ["docker", "compose", "-p", project, "-f", str(ROOT / "compose.qa.yaml")]
    env = {**os.environ, "N27_QA_DB_PASSWORD": secrets.token_hex(32)}
    try:
        subprocess.run(["docker", "compose", "version"], cwd=ROOT, check=True)
        subprocess.run(["docker", "info"], cwd=ROOT, stdout=subprocess.DEVNULL, check=True)
    except (FileNotFoundError, subprocess.CalledProcessError):
        raise SystemExit("Install/start Docker Desktop with Docker Compose v2, then retry.") from None
    code = 1
    try:
        code = subprocess.run(
            compose + ["up", "--build", "--abort-on-container-exit", "--exit-code-from", "test"],
            env=env, cwd=ROOT,
        ).returncode
    finally:
        # Only this randomly named isolated QA project is removed.
        cleanup = subprocess.run(compose + ["down", "--volumes", "--remove-orphans"], env=env, cwd=ROOT)
        if cleanup.returncode:
            print("QA cleanup incomplete. Remove only the temporary project:", project)
            code = code or cleanup.returncode
    raise SystemExit(code)


if __name__ == "__main__":
    main()
