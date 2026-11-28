import os
from pathlib import Path
from app.collectors.command_collector import CommandCollector
from app.collectors.process_collector import ProcessCollector
from app.collectors.manager import CollectorManager

def test_command_collector_approved_commands():
    collector = CommandCollector("./demo/sandbox")
    
    # Help command
    res_help = collector.execute_terminal_command("help")
    assert res_help["exit_code"] == 0
    assert "PHANTOMSHELL CONSTRAINED TERMINAL" in res_help["output"]

    # Status command
    res_status = collector.execute_terminal_command("status")
    assert res_status["exit_code"] == 0
    assert "TELEMETRY STATUS" in res_status["output"]

    # Rules command
    res_rules = collector.execute_terminal_command("rules")
    assert res_rules["exit_code"] == 0
    assert "RULE_UNUSUAL_PROCESS" in res_rules["output"]

def test_collector_manager_lifecycle():
    manager = CollectorManager("./demo/sandbox")
    assert manager.is_monitoring_active is False

    manager.start_monitoring()
    assert manager.is_monitoring_active is True

    manager.pause_monitoring()
    assert manager.is_paused is True

    manager.resume_monitoring()
    assert manager.is_paused is False

    manager.stop_monitoring()
    assert manager.is_monitoring_active is False

def test_process_collector_snapshot():
    proc_coll = ProcessCollector()
    pids = proc_coll._snapshot_pids()
    assert isinstance(pids, set)
    assert len(pids) > 0
