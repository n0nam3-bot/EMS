#!/usr/bin/env python3
"""Validate the protected EMS-0011 deployment workflow companion."""
from pathlib import Path
import subprocess
import sys

try:
    import yaml
except ImportError as exc:
    raise SystemExit("Install PyYAML to run this optional workflow validator: python -m pip install pyyaml") from exc

workflow_path = Path(__file__).with_name("deploy-release.yml")
workflow = yaml.load(workflow_path.read_text(encoding="utf-8"), Loader=yaml.BaseLoader)

triggers = workflow.get("on", {})
manual_inputs = triggers.get("workflow_dispatch", {}).get("inputs", {})
assert list(manual_inputs) == ["release_id"], f"Unexpected manual inputs: {list(manual_inputs)}"
release_input = manual_inputs["release_id"]
assert release_input.get("type") == "choice", "release_id must be a dropdown choice"
assert release_input.get("default") == "latest-published", "latest-published must be the default"
assert "latest-published" in release_input.get("options", []), "latest-published option missing"
assert "EMS-0010" in release_input.get("options", []) and "EMS-0011" in release_input.get("options", []), "Expected exact release options missing"
assert "requested_by" not in manual_inputs, "Requester must not be a user-entered workflow input"
assert triggers.get("repository_dispatch", {}).get("types") == ["ems-release-deploy"], "repository_dispatch event type mismatch"

checked = 0
for job_name, job in workflow.get("jobs", {}).items():
    for index, step in enumerate(job.get("steps", [])):
        script = step.get("run")
        if not script:
            continue
        result = subprocess.run(["bash", "-n"], input=script, text=True, capture_output=True)
        if result.returncode:
            print(f"Bash syntax failed in job={job_name}, step={step.get('name', index)}:\n{result.stderr}", file=sys.stderr)
            raise SystemExit(result.returncode)
        checked += 1

print("YAML parsed successfully")
print("workflow_dispatch: one release_id choice dropdown; no requested_by input")
print("repository_dispatch: ems-release-deploy")
print(f"Bash syntax checks passed: {checked}")
