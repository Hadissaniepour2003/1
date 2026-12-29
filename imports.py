import re, io, os, httpx
from pypdf import PdfReader
from planner import Module


def extract(data, assist=False):
    pages = PdfReader(io.BytesIO(data)).pages
    if len(pages) > 80:
        raise ValueError()
    rows = []
    warnings = []
    for page, p in enumerate(pages, 1):
        lines = p.extract_text().splitlines()
        if not any(line.strip() for line in lines):
            warnings.append(f"p.{page} — OCR?")
        for line in lines:
            if not line.strip():
                continue
            source = f"p.{page} • {line[:440]}"
            try:
                code, title, credits, kind, requires, attempts, deadline, slot = [
                    v.strip() for v in line.split("|")
                ]
                if not re.fullmatch(r"\d+ ECTS", credits):
                    raise ValueError()
                m = Module(
                    code=code,
                    title=title,
                    ects=int(credits.split()[0]),
                    kind={"Pflicht": "Core", "Wahl": "Elective"}.get(kind, kind),
                    requires=[] if requires == "-" else requires.split(","),
                    attempts=None if attempts == "-" else int(attempts),
                    deadline=None if deadline == "-" else deadline,
                    slot=None if slot == "-" else slot,
                    source=source,
                    confidence=0.9,
                )
                rows.append(m)
            except ValueError:
                warnings.append(source)
    if len(rows) > 150 or len(warnings) > 500:
        raise ValueError()
    hint = None
    if assist and warnings:
        url = os.environ.get("AI_URL")
        if not url:
            raise RuntimeError()
        r = httpx.post(
            url,
            headers={"Authorization": "Bearer " + os.getenv("AI_KEY", "local")},
            json={
                "model": os.getenv("AI_MODEL", "local"),
                "messages": [
                    {
                        "role": "system",
                        "content": "List questions a student should ask about these ambiguous excerpts. Do not assert any rules.",
                    },
                    {"role": "user", "content": "\n".join(warnings)[:4000]},
                ],
            },
            timeout=15,
        )
        hint = str(r.json()["choices"][0]["message"]["content"])[:2000]
    return dict(rows=rows, warnings=warnings, hint=hint)
