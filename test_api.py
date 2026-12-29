from main import app
from demo import demo
from fastapi.testclient import TestClient
from reportlab.pdfgen.canvas import Canvas
from io import BytesIO

client = TestClient(app, headers={"x-university": "1"})


def test_save(tmp_path, monkeypatch):
    monkeypatch.setenv("DB", str(tmp_path / "test"))
    p = client.get("/api/plans").json()[0]["plan"]
    assert client.put("/api/plans/main?rev=1", json=p).status_code == 200
    assert client.put("/api/plans/main?rev=1", json=p).status_code == 409
    assert "20270111" in client.post("/api/calendar", json=p).text
    assert client.post("/api/optimize", json=p).status_code == 200


def test_pdf():
    buf = BytesIO()
    c = Canvas(buf)
    c.setFont("Helvetica", 9)
    c.drawString(
        20,
        700,
        "CS999 | Robotik | 6 ECTS | Pflicht | CS101 | 3 | 2027-01-10 | 2 09:00-10:00",
    )
    c.drawString(20, 680, "Maybe required")
    c.save()
    data = client.post(
        "/api/pdf", content=buf.getvalue(), headers={"Content-Type": "application/pdf"}
    ).json()
    assert data["warnings"] and data["rows"][0]["attempts"] == 3


def test_rejections():
    assert client.post("/api/audit", json={}).status_code == 422
    assert (
        client.post(
            "/api/pdf", content=b"bad", headers={"Content-Type": "application/pdf"}
        ).status_code
        == 422
    )
    assert TestClient(app).post("/api/plans", json={}).status_code == 403
