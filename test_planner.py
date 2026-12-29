from demo import demo
from planner import audit, optimize, Plan
import pytest


def test_credits():
    p = demo()
    assert audit(p)["missing"] == 120
    p.modules[10].status = "Recognized"
    assert audit(p)["earned"] == 66


def test_conflict():
    p = demo()
    p.modules[11].slot = p.modules[10].slot
    assert ["overlap", "CS302", "CS301"] in audit(p)["issues"]
    assert optimize(p) is None


def test_retry():
    p = demo()
    m = p.modules[5]
    m.status = "Failed"
    m.failures = 1
    assert ["requires", "CS301", "CS201"] in audit(p)["issues"]
    assert optimize(p) is None
    p.modules[10].status = "Planned"
    q = optimize(p)
    assert not audit(q)["issues"]
    m.failures = 3
    assert optimize(p) is None


def test_cycle():
    p = demo()
    p.modules[0].requires = ["CS601"]
    with pytest.raises(ValueError):
        Plan.model_validate(p.model_dump())


def test_skipped_and_cap():
    p = demo()
    p.modules[20].status = "Skipped"
    assert ["electives"] in audit(p)["issues"]
    assert optimize(p) is None
    p = demo()
    p.cap = 24
    assert ["load", "3"] in audit(p)["issues"]
    assert optimize(p) is None


def test_elective_cap():
    p = demo()
    p.electives = 6
    for m in p.modules:
        m.status = "Passed"
    assert audit(p)["earned"] == 162
    assert audit(p)["missing"] == 0
