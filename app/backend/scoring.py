"""Book-accurate scoring keys and analytics calculators for Feeling Great."""

from __future__ import annotations

from typing import Any


def _lookup_band(score: float, bands: list[tuple[float, float, str, str]]) -> tuple[str, str]:
    for low, high, label, meaning in bands:
        if low <= score <= high:
            return label, meaning
    return bands[-1][2], bands[-1][3]


DEPRESSION_ANXIETY_BANDS = [
    (0, 0, "No symptoms", "That's terrific! You don't seem to have any symptoms at all."),
    (1, 2, "Borderline", "These scores are normal, but you could use a little tune-up."),
    (3, 5, "Mild", "Although your scores are not greatly elevated, this is enough depression or anxiety to take the joy out of life."),
    (6, 10, "Moderate", "You're feeling quite a bit of depression or anxiety. These scores reflect considerable unhappiness."),
    (11, 15, "Severe", "You have fairly strong feelings of depression or anxiety. The tools in this book can help transform negative feelings into joy."),
    (16, 20, "Extreme", "Scores in this range indicate intense suffering. The good news is that the prognosis for improvement is very positive."),
]

ANGER_BANDS = [
    (0, 0, "No anger", "You are not experiencing anger right now."),
    (1, 2, "A little anger", "Minimal feelings of frustration or irritation."),
    (3, 5, "Mild anger", "Mild feelings of anger or annoyance."),
    (6, 10, "Moderate anger", "Moderate anger or resentment."),
    (11, 15, "Severe anger", "Strong feelings of anger or resentment."),
    (16, 20, "Extreme anger", "Intense anger or fury."),
]

RELATIONSHIP_BANDS = [
    (0, 10, "Extremely dissatisfied", "Extremely dissatisfied with this relationship."),
    (11, 15, "Very dissatisfied", "Very dissatisfied with this relationship."),
    (16, 20, "Moderately dissatisfied", "Moderately dissatisfied with this relationship."),
    (21, 25, "Somewhat satisfied", "Somewhat satisfied with this relationship."),
    (26, 28, "Moderately satisfied", "Moderately satisfied with this relationship."),
    (29, 30, "Extremely satisfied", "Extremely satisfied with this relationship."),
]

TEMPTATIONS_BANDS = [
    (0, 0, "No cravings", "No cravings or urges to use right now."),
    (1, 5, "Mild urges", "Mild cravings or urges."),
    (6, 10, "Moderate urges", "Moderate cravings or urges."),
    (11, 15, "Strong urges", "Strong cravings or urges."),
    (16, 20, "Intense urges", "Very strong cravings or urges to use."),
]

HAPPINESS_BANDS = [
    (0, 1, "No happiness", "Barely having any positive feelings right now — we can work together and fix that."),
    (2, 2, "Minimal happiness", "Very few positive feelings. Lots of room for improvement."),
    (3, 5, "Some happiness", "Somewhat positive, which is promising. We should be able to make things a lot better."),
    (6, 10, "Moderate happiness", "Feeling moderately positive. That's good!"),
    (11, 15, "A lot of happiness", "Feeling very positive and happy, with room for feeling even happier."),
    (16, 19, "Extreme happiness", "Really good! Feeling extremely positive in at least one area."),
    (20, 20, "Tremendous happiness", "This is fabulous!"),
]

WILLINGNESS_BANDS = [
    (0, 0, "Unwilling", "Not willing to do the written exercises right now. Reading alone is a first step, though written tools unlock the full benefit."),
    (1, 5, "Minimally willing", "Not particularly enthusiastic yet — try a few exercises and see if you get in the groove."),
    (6, 10, "Somewhat to moderately willing", "Somewhat willing, perhaps a bit ambivalent. Open to the possibility of doing the written exercises."),
    (11, 15, "Very willing", "Pretty willing to do the written exercises while reading."),
    (16, 19, "Extremely willing", "Great! Willing to put forth extra effort to learn how to change how you think and feel."),
    (20, 20, "Totally willing", "This is fabulous! Wow! Kudos!"),
]

DISTORTION_QUIZ_BANDS = [
    (0, 0, "0 checked", "If you didn't check off any distortions, try reviewing the thought again closely."),
    (1, 3, "Good start", "That's pretty good! You found at least one and maybe several distortions."),
    (4, 7, "Fantastic job", "You did a fantastic job! Way to go!"),
    (8, 10, "Cognitive therapy genius", "Wow! You did an awesome job! Keep up the great work!"),
]

ASSESSMENT_BANDS_MAP = {
    "depression": (20, DEPRESSION_ANXIETY_BANDS),
    "anxiety": (20, DEPRESSION_ANXIETY_BANDS),
    "anger": (20, ANGER_BANDS),
    "relationship": (30, RELATIONSHIP_BANDS),
    "temptations": (20, TEMPTATIONS_BANDS),
    "happiness": (20, HAPPINESS_BANDS),
    "willingness": (20, WILLINGNESS_BANDS),
}


def score_single_scale(scale_type: str, items: list[int | float]) -> dict[str, Any]:
    """Score a standard Dr. Burns scale."""
    total = sum(float(x) for x in items if x is not None)
    max_score, bands = ASSESSMENT_BANDS_MAP[scale_type]
    severity, meaning = _lookup_band(total, bands)
    return {
        "total": total,
        "max_score": max_score,
        "severity": severity,
        "meaning": meaning,
    }


def compute_scores(exercise_id: str, payload: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """
    Compute book-accurate scores and extract assessment_summaries rows.
    Returns (scores_dict, summaries_list).
    """
    scores: dict[str, Any] = {}
    summaries: list[dict[str, Any]] = []

    # 1. Standard multi-part assessments (Ch 1, Ch 28, Ch 8, Ch 31)
    if "scales" in payload and isinstance(payload["scales"], dict):
        phase = payload.get("phase", "single")
        scale_results: dict[str, Any] = {}
        suicidal_total = 0.0

        for scale_name, items in payload["scales"].items():
            if not isinstance(items, list):
                continue
            if scale_name in ASSESSMENT_BANDS_MAP:
                res = score_single_scale(scale_name, items)
                scale_results[scale_name] = res
                summaries.append({
                    "assessment_type": scale_name,
                    "phase": phase,
                    "total_score": res["total"],
                    "max_score": res["max_score"],
                    "severity": res["severity"],
                    "suicidal_flag": 0,
                })
            elif scale_name == "suicidal":
                suicidal_total = sum(float(x) for x in items if x is not None)
                scale_results["suicidal"] = {
                    "total": suicidal_total,
                    "max_score": len(items) * 4,
                    "severity": "Alert" if suicidal_total > 0 else "None",
                    "meaning": "Please reach out for support immediately if you are having suicidal thoughts." if suicidal_total > 0 else "No suicidal thoughts reported.",
                }
                summaries.append({
                    "assessment_type": "suicidal",
                    "phase": phase,
                    "total_score": suicidal_total,
                    "max_score": len(items) * 4,
                    "severity": scale_results["suicidal"]["severity"],
                    "suicidal_flag": 1 if suicidal_total > 0 else 0,
                })
            elif scale_name == "positive_feelings":
                total = sum(float(x) for x in items if x is not None)
                scale_results["positive_feelings"] = {
                    "total": total,
                    "max_score": 40,
                    "severity": f"{round((total / 40) * 100)}% Positive",
                    "meaning": "Positive Feelings Survey (0–40 scale).",
                }
                summaries.append({
                    "assessment_type": "positive_feelings",
                    "phase": phase,
                    "total_score": total,
                    "max_score": 40,
                    "severity": scale_results["positive_feelings"]["severity"],
                    "suicidal_flag": 0,
                })

        scores["scales"] = scale_results
        scores["suicidal_flag"] = suicidal_total > 0

        # If both before & after are in the same payload (e.g. Ch 31 Brief Mood Survey)
        if "after_scales" in payload and isinstance(payload["after_scales"], dict):
            after_results: dict[str, Any] = {}
            deltas: dict[str, Any] = {}
            for scale_name, items in payload["after_scales"].items():
                if not isinstance(items, list):
                    continue
                if scale_name in ASSESSMENT_BANDS_MAP:
                    res = score_single_scale(scale_name, items)
                    after_results[scale_name] = res
                    summaries.append({
                        "assessment_type": scale_name,
                        "phase": "after",
                        "total_score": res["total"],
                        "max_score": res["max_score"],
                        "severity": res["severity"],
                        "suicidal_flag": 0,
                    })
                    if scale_name in scale_results:
                        b = scale_results[scale_name]["total"]
                        a = res["total"]
                        pct = round(((b - a) / b) * 100, 1) if b > 0 else 0.0
                        deltas[scale_name] = {"before": b, "after": a, "change": a - b, "pct_reduction": pct}
                elif scale_name == "positive_feelings":
                    total = sum(float(x) for x in items if x is not None)
                    after_results["positive_feelings"] = {"total": total, "max_score": 40, "severity": f"{round((total/40)*100)}% Positive"}
                    summaries.append({
                        "assessment_type": "positive_feelings",
                        "phase": "after",
                        "total_score": total,
                        "max_score": 40,
                        "severity": after_results["positive_feelings"]["severity"],
                        "suicidal_flag": 0,
                    })
            scores["after_scales"] = after_results
            scores["deltas"] = deltas

    # 2. Cognitive Distortions Quiz
    if "checked_distortions" in payload and isinstance(payload["checked_distortions"], list):
        count = len(payload["checked_distortions"])
        severity, meaning = _lookup_band(count, DISTORTION_QUIZ_BANDS)
        scores["distortions_count"] = count
        scores["severity"] = severity
        scores["meaning"] = meaning

    # 3. Daily Mood Journal
    if "emotions" in payload and isinstance(payload["emotions"], list):
        now_vals = [float(e["now"]) for e in payload["emotions"] if e.get("now") not in (None, "")]
        after_vals = [float(e["after"]) for e in payload["emotions"] if e.get("after") not in (None, "")]
        goal_vals = [float(e["goal"]) for e in payload["emotions"] if e.get("goal") not in (None, "")]
        avg_now = round(sum(now_vals) / len(now_vals), 1) if now_vals else 0.0
        avg_after = round(sum(after_vals) / len(after_vals), 1) if after_vals else None
        avg_goal = round(sum(goal_vals) / len(goal_vals), 1) if goal_vals else None
        pct_reduction = round(((avg_now - avg_after) / avg_now) * 100, 1) if (avg_now > 0 and avg_after is not None) else None
        scores["emotions_summary"] = {
            "avg_now": avg_now,
            "avg_goal": avg_goal,
            "avg_after": avg_after,
            "pct_reduction": pct_reduction,
        }

    if "thoughts" in payload and isinstance(payload["thoughts"], list):
        t_now = [float(t["now"]) for t in payload["thoughts"] if t.get("now") not in (None, "")]
        t_after = [float(t["after"]) for t in payload["thoughts"] if t.get("after") not in (None, "")]
        avg_t_now = round(sum(t_now) / len(t_now), 1) if t_now else 0.0
        avg_t_after = round(sum(t_after) / len(t_after), 1) if t_after else None
        t_reduction = round(((avg_t_now - avg_t_after) / avg_t_now) * 100, 1) if (avg_t_now > 0 and avg_t_after is not None) else None
        scores["thoughts_summary"] = {
            "count": len(payload["thoughts"]),
            "avg_now": avg_t_now,
            "avg_after": avg_t_after,
            "pct_reduction": t_reduction,
        }

    # 4. Decision-Making Tool (#32)
    if "option_a" in payload and "option_b" in payload:
        def _net(opt: dict[str, Any]) -> float:
            pros = sum(float(x.get("weight", 0)) for x in opt.get("pros", []))
            cons = sum(float(x.get("weight", 0)) for x in opt.get("cons", []))
            return pros - cons

        net_a = _net(payload["option_a"])
        net_b = _net(payload["option_b"])
        if (net_a >= 10 and net_b <= -10) or (net_b >= 10 and net_a <= -10):
            pattern = "No-brainer decision"
        elif net_a > 0 and net_b > 0:
            pattern = "Can't lose decision"
        elif net_a < 0 and net_b < 0:
            pattern = "Can't win decision"
        else:
            pattern = "Fence sitter"
        scores["decision"] = {"net_a": net_a, "net_b": net_b, "pattern": pattern}

    # 5. Session Evaluation (Ch 31)
    if "evaluation_sections" in payload and isinstance(payload["evaluation_sections"], dict):
        eval_totals = {}
        for sec_key, vals in payload["evaluation_sections"].items():
            if isinstance(vals, list):
                eval_totals[sec_key] = sum(float(x) for x in vals if x is not None)
        scores["evaluation_totals"] = eval_totals

    return scores, summaries
