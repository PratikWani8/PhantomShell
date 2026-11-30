# PhantomShell Demo Environment & Fixtures

This directory contains deterministic, reproducible fixtures and scenarios for evaluating PhantomShell in **DEMO MODE**.

## Purpose

Demo mode allows judges and evaluators to inspect all features of PhantomShell—including deterministic detection, risk scoring, WebSocket timeline updates, and Ghost AI commentary—without requiring real malware, live network attacks, or destructive OS behavior.

## Guiding Principles

1. **Explicit Simulated Labeling**: Every event generated in Demo Mode has `is_simulated = True` and is visibly tagged with the `[SIMULATED]` badge in the UI.
2. **Deterministic Rules Apply Equitably**: Fixture events pass through the exact same deterministic rule pipeline, risk scorer, and AI explanation engine as live telemetry.
3. **Reproducibility**: Pre-packaged scenarios can be triggered with one click and reset anytime without affecting live telemetry.
4. **Offline Friendly**: Works 100% offline. If local Ollama is offline, the built-in deterministic Ghost fallback provides atmospheric yet grounded explanations.

## Included Fixture Scenarios

- **Ransomware / File Burst**: 12 rapid file alterations in 2 seconds triggers `RULE_FILE_BURST`.
- **Offensive Utility**: Materialization of `mimikatz.exe` or `nc.exe` triggers `RULE_UNUSUAL_PROCESS`.
- **Sandbox Boundary Breach**: Terminal traversal attempt `ls ../../../` triggers `RULE_WORKSPACE_BOUNDARY`.
- **Sensitive Path Harvest**: Attempted probe of `.aws/credentials` or `.ssh/id_rsa` triggers `RULE_SENSITIVE_PATH`.
- **Benign Developer Flow**: Safe commands (`whoami`, `date`, `status`) and normal file saves that produce telemetry without triggering false alarms.
