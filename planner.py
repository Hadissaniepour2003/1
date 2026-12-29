from typing import Literal, Annotated
from datetime import date
from pydantic import BaseModel, Field, ConfigDict, model_validator
from ortools.sat.python import cp_model as cp

Code = Annotated[str, Field(pattern=r"^[A-Z][A-Z0-9-]{0,15}$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Module(Strict):
    code: Code
    title: str = Field(min_length=1, max_length=120)
    ects: int = Field(gt=0, le=60)
    kind: Literal["Core", "Elective"]
    requires: list[Code]
    deadline: date | None = None
    slot: str | None = Field(
        None, pattern=r"^[1-7] ([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$"
    )
    attempts: int | None = Field(None, ge=1, le=20)
    failures: int = Field(0, ge=0, le=20)
    status: Literal[
        "Passed", "Recognized", "Active", "Planned", "Failed", "Skipped"
    ] = "Planned"
    term: int = Field(1, ge=1, le=16)
    source: str = Field(min_length=1, max_length=500)
    confidence: float = Field(ge=0, le=1)

    @property
    def done(self):
        return self.status in ("Passed", "Recognized")

    @property
    def blocked(self):
        return (
            not self.done
            and self.attempts is not None
            and self.failures >= self.attempts
        )


class Plan(Strict):
    name: str = Field(min_length=1, max_length=100)
    school: str = Field(min_length=1, max_length=100)
    year: int = Field(ge=2000, le=2090)
    current: int = Field(ge=1, le=16)
    electives: int = Field(ge=0, le=960)
    cap: int = Field(ge=1, le=60)
    modules: list[Module] = Field(min_length=1, max_length=150)

    @model_validator(mode="after")
    def check(self):
        codes = {m.code for m in self.modules}
        if len(codes) != len(self.modules):
            raise ValueError("Duplicate code")
        seen = set()
        for m in self.modules:
            if m.slot and m.slot[2:7] >= m.slot[8:]:
                raise ValueError("Invalid time")
            if m.status == "Skipped" and m.kind == "Core":
                raise ValueError("Required module")
            if m.status == "Failed" and not m.failures:
                raise ValueError("Missing failure count")
        while seen != codes:
            new = {m.code for m in self.modules if set(m.requires) <= seen}
            if seen == new:
                raise ValueError("Unknown prerequisite or cycle")
            seen = new
        return self


def overlaps(a, b):
    x, y = a.slot, b.slot
    return x and y and x[0] == y[0] and x[2:7] < y[8:] and y[2:7] < x[8:]


def audit(p):
    index = {m.code: m for m in p.modules}
    issues = []
    loads = {}
    core = earned = optional = 0
    for i, m in enumerate(p.modules):
        if m.kind == "Core":
            core += m.ects
            if m.done:
                earned += m.ects
        elif m.done:
            optional += m.ects
        if m.done or m.status == "Skipped":
            continue
        if m.blocked:
            issues.append(["limit", m.code])
        if m.status == "Failed":
            issues.append(["retry", m.code])
        if m.term < p.current or (m.status == "Active" and m.term != p.current):
            issues.append(["term", m.code])
        for code in m.requires:
            r = index[code]
            if not r.done and (
                r.term >= m.term
                or r.status in ("Skipped", "Failed")
                or r.blocked
                or m.status == "Active"
            ):
                issues.append(["requires", m.code, code])
        loads[m.term] = loads.get(m.term, 0) + m.ects
        for n in p.modules[:i]:
            if (
                not n.done
                and n.status != "Skipped"
                and n.term == m.term
                and overlaps(n, m)
            ):
                issues.append(["overlap", m.code, n.code])
    for t, v in loads.items():
        if v > p.cap:
            issues.append(["load", str(t)])
    if (
        sum(m.ects for m in p.modules if m.kind == "Elective" and m.status != "Skipped")
        < p.electives
    ):
        issues.append(["electives"])
    earned += min(optional, p.electives)
    return dict(
        total=core + p.electives,
        earned=earned,
        missing=core + p.electives - earned,
        electiveEarned=optional,
        issues=issues,
    )


def optimize(plan):
    p = plan.model_copy(deep=True)
    model = cp.CpModel()
    terms = range(p.current, 17)
    todo = [m for m in p.modules if not m.done and m.status != "Skipped"]
    x = {m.code: {t: model.new_bool_var(f"{m.code}-{t}") for t in terms} for m in todo}
    end = model.new_int_var(p.current, 16, "end")
    penalty = []
    for i, m in enumerate(todo):
        row = x[m.code]
        model.add_exactly_one(row.values())
        if m.blocked:
            return None
        if m.status == "Active":
            model.add(row[p.current] == 1)
        for t, b in row.items():
            model.add(end >= t * b)
            penalty.append(abs(t - m.term) * b)
            for c in m.requires:
                if c in x:
                    model.add(b <= sum(x[c][s] for s in terms if s < t))
            for n in todo[:i]:
                if overlaps(m, n):
                    model.add(b + x[n.code][t] <= 1)
    for t in terms:
        load = sum(m.ects * x[m.code][t] for m in todo)
        model.add(load <= p.cap)
        square = model.new_int_var(0, p.cap**2, "square")
        model.add_multiplication_equality(square, [load, load])
        penalty.append(square)
    model.minimize(100000 * end + sum(penalty))
    solver = cp.CpSolver()
    solver.parameters.max_time_in_seconds = 3
    solver.parameters.num_search_workers = 2
    if solver.solve(model) not in (cp.OPTIMAL, cp.FEASIBLE):
        return None
    for m in todo:
        m.term = next(t for t in terms if solver.value(x[m.code][t]))
        if m.status == "Failed":
            m.status = "Planned"
    return None if audit(p)["issues"] else p
