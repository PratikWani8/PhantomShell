from app.detection.scorer import RiskScorer

def test_risk_scorer_calculations():
    # Critical severity with high confidence
    score, label, factors = RiskScorer.calculate_score("critical", 1.0)
    assert score >= 75
    assert label == "High"
    assert factors["final_score"] == score
    assert "scoring_formula" in factors

    # Low severity
    score_low, label_low, _ = RiskScorer.calculate_score("low", 0.8)
    assert 20 <= score_low < 50
    assert label_low in ("Informational", "Low")

    # Informational
    score_info, label_info, _ = RiskScorer.calculate_score("info", 0.5)
    assert score_info < 25
    assert label_info == "Informational"

def test_risk_scorer_bounds():
    # Clamps exceeding values to 0-100
    score, _, _ = RiskScorer.calculate_score("critical", 5.0, {"repeat_multiplier": 3.0})
    assert score <= 100

    score_neg, _, _ = RiskScorer.calculate_score("low", -1.0)
    assert score_neg >= 0
