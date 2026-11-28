import pytest
from app.ai.fallback import DeterministicGhostFallback
from app.ai.harness import AIHarness
from app.detection.engine import DetectionEngine

def test_deterministic_fallback():
    incident_data = {
        "id": "inc-test-123",
        "rule_id": "RULE_FILE_BURST",
        "rule_name": "File Change Burst",
        "severity": "medium",
        "evidence_summary": "14 file writes detected in 3 seconds",
        "suggested_investigation": "Inspect touched files."
    }

    fallback = DeterministicGhostFallback.generate_incident_explanation(incident_data)
    assert fallback["is_fallback"] is True
    assert "THE GHOST:" in fallback["narration"]
    assert "File Change Burst" in fallback["factual_explanation"]
    assert "Inspect touched files." in fallback["recommendation"]

def test_ai_harness_tools():
    engine = DetectionEngine()
    harness = AIHarness(detection_engine=engine)
    
    # 1. get_active_rules
    rules = harness.get_active_rules()
    assert len(rules) >= 6

    # 2. get_system_summary
    summary = harness.get_system_summary()
    assert "total_events" in summary

    # 3. get_recent_events
    events = harness.get_recent_events(limit=5)
    assert isinstance(events, list)

    # 4. get_incident_details
    details = harness.get_incident_details("non-existent-id")
    assert details is None

    # 5. Fallback explanation synthesis
    chat_fb = DeterministicGhostFallback.generate_chat_fallback("What happened?", "Observed events")
    assert "THE GHOST:" in chat_fb
    assert "OBSERVED EVIDENCE:" in chat_fb
