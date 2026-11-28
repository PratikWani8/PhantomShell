import pytest
from fastapi.testclient import TestClient

def test_api_health(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["application"] == "PhantomShell"

def test_api_system_summary(client: TestClient):
    res = client.get("/api/system/summary")
    assert res.status_code == 200
    data = res.json()
    assert "total_events" in data
    assert "total_incidents" in data
    assert "latest_ghost_narration" in data

def test_api_monitoring_lifecycle(client: TestClient):
    res_start = client.post("/api/monitoring/start")
    assert res_start.status_code == 200
    assert res_start.json()["status"]["is_active"] is True

    res_pause = client.post("/api/monitoring/pause")
    assert res_pause.status_code == 200
    assert res_pause.json()["status"]["is_paused"] is True

    res_resume = client.post("/api/monitoring/resume")
    assert res_resume.status_code == 200
    assert res_resume.json()["status"]["is_paused"] is False

    res_stop = client.post("/api/monitoring/stop")
    assert res_stop.status_code == 200
    assert res_stop.json()["status"]["is_active"] is False

def test_api_terminal_execution(client: TestClient):
    res = client.post("/api/terminal/execute", json={"command": "status"})
    assert res.status_code == 200
    data = res.json()
    assert data["exit_code"] == 0
    assert "TELEMETRY STATUS" in data["output"]

def test_api_rules(client: TestClient):
    res = client.get("/api/rules")
    assert res.status_code == 200
    rules = res.json()
    assert len(rules) >= 6

def test_api_demo_flow(client: TestClient):
    # Run curated demo
    res_demo = client.post("/api/demo/run-curated")
    assert res_demo.status_code == 200
    assert res_demo.json()["status"] == "success"

    # Verify events created
    res_events = client.get("/api/events?is_simulated=true")
    assert res_events.status_code == 200
    assert res_events.json()["total"] > 0

    # Verify incidents created
    res_inc = client.get("/api/incidents?is_simulated=true")
    assert res_inc.status_code == 200
    assert res_inc.json()["total"] > 0

    # Reset demo fixtures
    res_reset = client.post("/api/demo/reset")
    assert res_reset.status_code == 200

    # Confirm cleared
    res_events_after = client.get("/api/events?is_simulated=true")
    assert res_events_after.json()["total"] == 0

def test_websocket_connection(client: TestClient):
    with client.websocket_connect("/ws/events") as websocket:
        data = websocket.receive_json()
        assert data["type"] == "handshake"
        assert data["data"]["server"] == "PhantomShell"
