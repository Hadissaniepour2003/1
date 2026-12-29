import sqlite3, os, uuid
from contextlib import closing
from fastapi import FastAPI, HTTPException, Request, Response, Body
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from demo import demo
from planner import Plan, audit, optimize
from imports import extract

app = FastAPI(title="University OS", version="1.0")


@app.middleware("http")
async def guard(req: Request, next):
    if req.method in ("PUT", "POST"):
        if req.headers.get("x-university") != "1":
            return Response(status_code=403)
        if (
            not req.headers.get("content-length", "").isdigit()
            or int(req.headers["content-length"]) > 5000000
        ):
            return Response(status_code=413)
    res = await next(req)
    res.headers["Cache-Control"] = "no-store"
    return res


@app.exception_handler(RequestValidationError)
async def invalid(req, e):
    return JSONResponse(
        {
            "detail": [
                ".".join(map(str, i["loc"])) + " " + i["msg"] for i in e.errors()[:5]
            ]
        },
        422,
    )


def db():
    con = sqlite3.connect(os.getenv("DB", "plans.sqlite"))
    con.execute(
        "CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY, body TEXT, rev INTEGER)"
    )
    con.execute(
        "INSERT OR IGNORE INTO plans VALUES(?,?,1)", ("main", demo().model_dump_json())
    )
    con.commit()
    return con


@app.get("/api/plans")
def plans():
    with closing(db()) as c:
        return [
            dict(id=k, plan=Plan.model_validate_json(v), rev=r)
            for k, v, r in c.execute("SELECT * FROM plans")
        ]


@app.post("/api/plans")
def fork(p: Plan):
    key = str(uuid.uuid4())
    with closing(db()) as c, c:
        c.execute("INSERT INTO plans VALUES(?,?,1)", (key, p.model_dump_json()))
    return key


@app.put("/api/plans/{key}")
def save(key: str, p: Plan, rev: int):
    with closing(db()) as c, c:
        if not c.execute(
            "UPDATE plans SET body=?,rev=rev+1 WHERE id=? AND rev=?",
            (p.model_dump_json(), key, rev),
        ).rowcount:
            raise HTTPException(409, "Reload")
    return rev + 1


@app.post("/api/audit")
def check(p: Plan):
    return audit(p)


@app.post("/api/optimize")
def solve(p: Plan):
    result = optimize(p)
    if not result:
        raise HTTPException(409, "Infeasible or timeout")
    return result


@app.post("/api/pdf")
def pdf(data: bytes = Body(media_type="application/pdf"), assist: bool = False):
    try:
        return extract(data, assist)
    except Exception:
        raise HTTPException(422, "Check PDF or provider")


@app.post("/api/calendar")
def calendar(p: Plan):
    from datetime import datetime, timezone

    rows = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//University OS//EN"]
    for m in p.modules:
        if m.deadline and not m.done and m.status != "Skipped":
            rows += [
                "BEGIN:VEVENT",
                f"UID:{p.year}-{m.code}@university.local",
                datetime.now(timezone.utc).strftime("DTSTAMP:%Y%m%dT%H%M%SZ"),
                m.deadline.strftime("DTSTART;VALUE=DATE:%Y%m%d"),
                f"SUMMARY:{m.code} - Deadline",
                "END:VEVENT",
            ]
    return Response(
        "\r\n".join(rows + ["END:VCALENDAR", ""]), media_type="text/calendar"
    )


app.mount("/", StaticFiles(directory="dist", html=True, check_dir=False))
