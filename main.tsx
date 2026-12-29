import { useState, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  GraduationCap,
  Columns3,
  Network,
  CalendarDays,
  GitBranch,
  Files,
  Globe,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Upload,
  SlidersHorizontal,
  Sparkles,
  Database,
  Workflow,
  Cpu,
  CodeXml,
  Waypoints,
  BrainCircuit,
  ShieldCheck,
  Monitor,
  BookOpen,
  MoreHorizontal,
  X,
  Download,
  Plus,
  Check,
  AlertTriangle,
  Menu,
  Landmark,
  ArrowRight,
} from "lucide-react";
import { Campus } from "./campus";
// @ts-ignore
import "@fontsource-variable/inter";
// @ts-ignore
import "./style.css";
type Mod = {
  code: string;
  title: string;
  ects: number;
  requires: string[];
  status: string;
  kind: string;
  term: number;
  slot: string | null;
  deadline: string | null;
  attempts: number | null;
  failures: number;
  source: string;
  confidence: number;
};
type Plan = {
  name: string;
  school: string;
  year: number;
  current: number;
  cap: number;
  electives: number;
  modules: Mod[];
};
type RecordPlan = { plan: Plan; id: string; rev: number };
type Audit = {
  earned: number;
  total: number;
  missing: number;
  electiveEarned: number;
  issues: string[][];
};
const icons = [
  Workflow,
  Database,
  Cpu,
  CodeXml,
  Waypoints,
  BrainCircuit,
  Network,
  Monitor,
  ShieldCheck,
  BookOpen,
];
async function api(
  path: string,
  body?: unknown,
  method = body ? "POST" : "GET",
) {
  const file = body instanceof File;
  const r = await fetch("/api/" + path, {
    method,
    headers: {
      "X-University": "1",
      "Content-Type": file ? "application/pdf" : "application/json",
    },
    body: file ? body : JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(String((await r.json().catch(() => ({}))).detail || r.status));
  return path === "calendar" ? r.text() : r.json();
}
function download(name: string, data: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([data]));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function App() {
  const [de, D] = useState(localStorage.lang === "de"),
    [page, P] = useState(0),
    [start, S] = useState(3),
    [all, A] = useState<RecordPlan[]>([]),
    [id, I] = useState("main"),
    [a, B] = useState<Audit>(),
    [modal, M] = useState(""),
    [edit, E] = useState<Mod>(),
    [draft, F] = useState(""),
    [notes, N] = useState(""),
    [error, H] = useState(""),
    [busy, W] = useState(false),
    [menu, U] = useState(false),
    [assist, G] = useState(false);
  const t = (en: string, g: string) => (de ? g : en);
  const nav = [
    t("Degree planner", "Studienplan"),
    t("Requirements", "Anforderungen"),
    t("Calendar", "Kalender"),
    t("Scenarios", "Szenarien"),
    t("Documents", "Dokumente"),
  ];
  const statuses: Record<string, string> = {
    Passed: t("Passed", "Bestanden"),
    Active: t("In progress", "Laufend"),
    Recognized: t("Recognized", "Anerkannt"),
    Failed: t("Failed", "Nicht bestanden"),
    Planned: t("Planned", "Geplant"),
    Skipped: t("Skipped", "Abgewählt"),
  };
  const labels: Record<string, string> = {
    retry: t("Resit needed", "Wiederholung nötig"),
    limit: t("Attempt limit", "Versuchsgrenze"),
    term: t("Check semester", "Semester prüfen"),
    requires: t("Missing prerequisite", "Voraussetzung fehlt"),
    overlap: t("Time conflict", "Zeitkonflikt"),
    load: t("Overload", "Überlastung"),
    electives: t("Select more electives", "Mehr Wahlfächer wählen"),
  };
  async function run(fn: () => Promise<void>) {
    W(true);
    H("");
    try {
      await fn();
    } catch (err) {
      H(
        t(
          "Could not complete action. Check input or constraints. ",
          "Eingaben oder Bedingungen prüfen. ",
        ) + String(err),
      );
    } finally {
      W(false);
    }
  }
  async function load(key: string, reset = true) {
    const rows: RecordPlan[] = await api("plans"),
      next = rows.find((r) => r.id === key)!;
    B(await api("audit", next.plan));
    A(rows);
    I(key);
    if (reset) S(next.plan.current);
    M("");
    P(0);
  }
  useEffect(() => {
    run(() => load("main"));
  }, []);
  useEffect(() => {
    document.documentElement.lang = de ? "de" : "en";
    localStorage.lang = de ? "de" : "en";
  }, [de]);
  const row = all.find((r) => r.id === id);
  if (!row || !a) return <main>{error || "University OS…"}</main>;
  const p = row.plan,
    mods = p.modules;
  async function save(plan: Plan, copy = false) {
    const key = copy ? await api("plans", plan) : id;
    if (!copy) await api("plans/" + id + "?rev=" + row!.rev, plan, "PUT");
    await load(key, copy);
  }
  function open(m: string) {
    H("");
    M(m);
    N("");
    G(false);
    F("");
  }
  function change(m: Mod) {
    E(m);
    open("module");
  }
  const term = (n: number) => {
    const y = p.year + Math.floor(n / 2);
    return n % 2
      ? t("Winter ", "Winter ") + y + "/" + String(y + 1).slice(2)
      : t("Summer ", "Sommer ") + y;
  };
  const percent = Math.round((a.earned * 100) / a.total);
  const upload = t("Import", "Importieren"),
    opt = t("Optimize plan", "Optimieren"),
    copy = t("New scenario", "Neues Szenario");
  const deadlines = mods
    .filter(
      (m) =>
        m.deadline && !["Passed", "Recognized", "Skipped"].includes(m.status),
    )
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
  function list(m: Mod, content: ReactNode) {
    return (
      <button className="line" key={m.code} onClick={() => change(m)}>
        <strong>{m.code}</strong>
        {m.title}
        <span>{content}</span>
        <ChevronRight />
      </button>
    );
  }
  function field(name: string, input: ReactNode) {
    return (
      <label>
        {name}
        {input}
      </label>
    );
  }
  function submit(label = t("Save", "Speichern")) {
    return (
      <button className="primary" disabled={busy}>
        {label}
      </button>
    );
  }
  const panel = (
    <>
      <button onClick={() => open(upload)}>
        <Upload />
        {upload}
      </button>
      <button className="primary" onClick={() => open(opt)}>
        <Sparkles />
        {opt}
      </button>
    </>
  );
  return (
    <>
      <aside className={menu ? "visible" : ""}>
        <h2>
          <GraduationCap size={33} />
          University OS
        </h2>
        <small>{t("Workspace", "Arbeitsbereich")}</small>
        {nav.map((v, i) => {
          const Icon = [Columns3, Network, CalendarDays, GitBranch, Files][i];
          return (
            <button
              key={i}
              className={page === i ? "selected" : ""}
              onClick={() => {
                P(i);
                U(false);
              }}
            >
              <Icon />
              {v}
            </button>
          );
        })}
        <footer>
          <button onClick={() => D(!de)}>
            <Globe />
            {de ? "Deutsch" : "English"}
            <span>{de ? "EN" : "DE"}</span>
          </button>
          <div className="user">
            <b>AM</b>
            <div>
              Alex Morgan<div>{t("Demo student", "Demo-Studierende")}</div>
            </div>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <button className="mobile" onClick={() => U(!menu)}>
            <Menu />
          </button>
          <div>
            <h1>{nav[page]}</h1>
            <button className="plain" onClick={() => P(3)}>
              <Landmark />
              {p.school} ·{" "}
              {id === "main" ? t("Main plan", "Hauptplan") : p.name}
              <ChevronDown />
            </button>
          </div>
          <div className="actions">{panel}</div>
        </header>
        {error && !modal && <p role="alert">{error}</p>}
        {page === 0 && (
          <>
            <section className="hero">
              <Campus />
              <div className="summary">
                <small>{t("Degree progress", "Studienfortschritt")}</small>
                <h2>{p.name}</h2>
                <div className="numbers">
                  <strong>{a.earned}</strong> / {a.total} ECTS <b>{percent}%</b>
                </div>
                <div className="track">
                  <div style={{ width: percent + "%" }} />
                </div>
                <div className="legend">
                  <span>
                    {a.earned} {t("completed", "erreicht")}
                  </span>
                  <span>
                    {a.missing} {t("remaining", "offen")}
                  </span>
                </div>
              </div>
            </section>
            {!!a.issues.length && (
              <button className="warn" onClick={() => P(1)}>
                <AlertTriangle />
                {a.issues.length} {t("issues to review", "Hinweise prüfen")}
                <ChevronRight />
              </button>
            )}
            <div className="toolbar">
              <h2>{t("Semester plan", "Semesterplan")}</h2>
              <button className="plain" onClick={() => open("settings")}>
                <SlidersHorizontal />
                {t("Preferences", "Einstellungen")}
              </button>
              <button
                aria-label="Previous"
                disabled={start === 1}
                onClick={() => S(start - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Next"
                disabled={start === 16}
                onClick={() => S(start + 1)}
              >
                <ChevronRight />
              </button>
            </div>
            <div className="board">
              {[start, start + 1, start + 2]
                .filter((n) => n <= 16)
                .map((n) => {
                  const items = mods.filter(
                    (m) => m.term === n && m.status !== "Skipped",
                  );
                  return (
                    <section className="column" key={n}>
                      <div className="colhead">
                        <div>
                          <strong>Semester {n}</strong>
                          {n === p.current && (
                            <em>{t("Current", "Aktuell")}</em>
                          )}
                          <div>{term(n)}</div>
                        </div>
                        <b>{items.reduce((s, m) => s + m.ects, 0)} ECTS</b>
                      </div>
                      {items.map((m) => {
                        const i = mods.indexOf(m) % 10,
                          Icon = icons[i];
                        return (
                          <button
                            className="card"
                            key={m.code}
                            onClick={() => change(m)}
                          >
                            <div>
                              <i className={"c" + i}>
                                <Icon />
                              </i>
                              {m.code}
                              <MoreHorizontal />
                            </div>
                            <strong>{m.title}</strong>
                            <div>
                              <b>{m.ects} ECTS</b>
                              <span className={m.status}>
                                {statuses[m.status]}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                      <button
                        className="add"
                        onClick={() => {
                          open("add");
                          F(String(n));
                        }}
                      >
                        <Plus />
                        {t("Add module", "Modul hinzufügen")}
                      </button>
                    </section>
                  );
                })}
            </div>
          </>
        )}
        {page === 1 && (
          <>
            <h2>
              {a.missing} ECTS {t("remaining", "offen")} ·{" "}
              {t("Electives", "Wahlbereich")} {a.electiveEarned}/{p.electives}
            </h2>
            {a.issues.map(([k, ...v], i) => (
              <p role="alert" key={i}>
                {labels[k]} · {v.join(" → ")}
              </p>
            ))}
            <h3>{t("Prerequisites → Module", "Voraussetzungen → Modul")}</h3>
            {mods.map((m) =>
              list(
                m,
                <>
                  {m.requires.join(" + ") || "—"} → {m.code} ·{" "}
                  {statuses[m.status]}
                </>,
              ),
            )}
          </>
        )}
        {page === 2 && (
          <>
            <button
              onClick={() =>
                run(async () =>
                  download("deadlines.ics", await api("calendar", p)),
                )
              }
            >
              <Download />
              {t("Export deadlines", "Fristen exportieren")} (.ics)
            </button>
            <h2>{t("Deadlines", "Fristen")}</h2>
            {deadlines.length ? deadlines.map((m) => list(m, m.deadline)) : "—"}
            <h2>{term(p.current)}</h2>
            {mods
              .filter(
                (m) => m.term === p.current && m.slot && m.status !== "Skipped",
              )
              .map((m) => list(m, m.slot))}
          </>
        )}
        {page === 3 && (
          <>
            <button onClick={() => open(copy)}>
              <GitBranch />
              {copy}
            </button>
            <p>
              {t(
                "Copy your plan before simulating failures or recognized credits.",
                "Vor der Simulation von Fehlversuchen oder Anerkennungen den Plan kopieren.",
              )}
            </p>
            {all.map((r, i) => (
              <button
                className="line"
                key={r.id}
                onClick={() => run(() => load(r.id))}
              >
                {i || "Main"} · {r.plan.name}
                {id === r.id && <Check />}
              </button>
            ))}
          </>
        )}
        {page === 4 && (
          <>
            <button
              onClick={() =>
                download("degree.json", JSON.stringify(p, null, 2))
              }
            >
              <Download />
              JSON
            </button>
            <h2>{t("Module sources", "Modulquellen")}</h2>
            {mods.map((m) =>
              list(m, m.source + " · " + Math.round(m.confidence * 100) + "%"),
            )}
          </>
        )}
      </main>
      {modal && (
        <div className="shade">
          <section role="dialog" aria-modal="true">
            <button className="close" aria-label="Close" onClick={() => M("")}>
              <X />
            </button>
            <h2>
              {modal === "module"
                ? edit?.title
                : modal === "settings"
                  ? t("Preferences", "Einstellungen")
                  : modal === "add"
                    ? t("Add module", "Modul hinzufügen")
                    : modal}
            </h2>
            {modal === "module" && edit && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget),
                    status = String(d.get("status")),
                    failures = Number(d.get("failures"));
                  run(() =>
                    save({
                      ...p,
                      modules: mods.map((m) =>
                        m === edit
                          ? {
                              ...m,
                              status,
                              failures:
                                status === "Failed" && edit.status !== "Failed"
                                  ? failures + 1
                                  : failures,
                              term: Number(d.get("term")),
                            }
                          : m,
                      ),
                    }),
                  );
                }}
              >
                <p>
                  {edit.code} · {edit.ects} ECTS ·{" "}
                  {edit.kind === "Core"
                    ? t("Core", "Pflicht")
                    : t("Elective", "Wahl")}
                </p>
                <p>
                  {t("Prerequisites", "Voraussetzungen")} ·{" "}
                  {edit.requires.join(", ") || "—"}
                  <br />
                  {t("Weekday / time", "Wochentag / Uhrzeit")} ·{" "}
                  {edit.slot || "—"}
                  <br />
                  {t("Deadline", "Frist")} · {edit.deadline || "—"}
                </p>
                {field(
                  "Status",
                  <select name="status" defaultValue={edit.status}>
                    {Object.keys(statuses)
                      .filter(
                        (k) => k !== "Skipped" || edit.kind === "Elective",
                      )
                      .map((k) => (
                        <option value={k} key={k}>
                          {statuses[k]}
                        </option>
                      ))}
                  </select>,
                )}
                {field(
                  "Semester",
                  <input
                    type="number"
                    required
                    min="1"
                    max="16"
                    name="term"
                    defaultValue={edit.term}
                  />,
                )}
                {field(
                  t("Previous failures", "Bisherige Fehlversuche") +
                    " / " +
                    (edit.attempts ?? "?"),
                  <input
                    type="number"
                    required
                    min="0"
                    max="20"
                    name="failures"
                    defaultValue={edit.failures}
                  />,
                )}
                <p>
                  {edit.source} · {edit.confidence * 100}%
                </p>
                {submit()}
              </form>
            )}
            {modal === copy && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() => save({ ...p, name: draft }, true));
                }}
              >
                {field(
                  "Name",
                  <input
                    required
                    maxLength={100}
                    onChange={(e) => F(e.target.value)}
                  />,
                )}
                {submit(copy)}
              </form>
            )}
            {(modal === opt || modal === "settings") && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget),
                    q = {
                      ...p,
                      cap: Number(d.get("cap")),
                      current: Number(d.get("current")),
                    };
                  run(async () => {
                    if (modal !== opt || draft)
                      await save(draft ? JSON.parse(draft) : q);
                    else F(JSON.stringify(await api("optimize", q)));
                  });
                }}
              >
                {!draft ? (
                  <>
                    {field(
                      t("ECTS limit per semester", "ECTS-Grenze pro Semester"),
                      <input
                        name="cap"
                        required
                        type="number"
                        min={1}
                        max={60}
                        defaultValue={p.cap}
                      />,
                    )}
                    {field(
                      t("Current semester", "Aktuelles Semester"),
                      <input
                        name="current"
                        required
                        type="number"
                        min={1}
                        max={16}
                        defaultValue={p.current}
                      />,
                    )}
                    {modal === opt && (
                      <p>
                        {t(
                          "Active modules stay fixed. Failed exams are scheduled for retry. Check attempts before applying.",
                          "Laufende Module bleiben fest. Fehlversuche werden neu geplant. Versuche prüfen.",
                        )}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    {t("Proposed schedule", "Vorschlag")}
                    {(JSON.parse(draft) as Plan).modules
                      .filter((m) => m.status === "Planned")
                      .map((m) => (
                        <div key={m.code}>
                          {m.code} → Semester {m.term}
                        </div>
                      ))}
                  </>
                )}
                {submit(
                  !draft && modal === opt
                    ? t("Preview", "Vorschau")
                    : undefined,
                )}
              </form>
            )}
            {modal === "add" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = Object.fromEntries(new FormData(e.currentTarget));
                  run(() =>
                    save({
                      ...p,
                      modules: [
                        ...mods,
                        {
                          ...d,
                          ects: Number(d.ects),
                          term: Number(draft),
                          requires: String(d.requires)
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                          source: t("Manual entry", "Manuell"),
                          confidence: 1,
                        } as unknown as Mod,
                      ],
                    }),
                  );
                }}
              >
                {field(
                  "Code",
                  <input
                    required
                    name="code"
                    pattern="[A-Z][A-Z0-9\-]{0,15}"
                  />,
                )}
                {field(t("Title", "Titel"), <input required name="title" />)}
                {field(
                  "ECTS",
                  <input type="number" min={1} max={60} required name="ects" />,
                )}
                {field(
                  t("Type", "Typ"),
                  <select name="kind">
                    <option value="Core">{t("Core", "Pflicht")}</option>
                    <option value="Elective">{t("Elective", "Wahl")}</option>
                  </select>,
                )}
                {field(
                  t("Prerequisites", "Voraussetzungen"),
                  <input name="requires" placeholder="CS101,CS102" />,
                )}
                {submit()}
              </form>
            )}
            {modal === upload && (
              <>
                <p>
                  {t(
                    "Import a full JSON plan or append PDF rows to a copy. Verify every rule and the elective target. Unmatched text is excluded.",
                    "JSON-Plan laden oder PDF-Zeilen an eine Kopie anhängen. Alle Regeln und Wahlpunkte prüfen. Unklare Zeilen werden ausgeschlossen.",
                  )}
                </p>
                <details>
                  <summary>PDF · {t("Format", "Format")}</summary>CS901 |
                  Robotics | 6 ECTS | Core | CS101 | 3 | 2027-01-15 | 1
                  10:00-11:00
                </details>
                <label>
                  <input
                    type="checkbox"
                    checked={assist}
                    onChange={(e) => G(e.target.checked)}
                  />
                  {t(
                    "Send unmatched excerpts to configured AI for review questions",
                    "Unklare Auszüge für Rückfragen an konfigurierte KI senden",
                  )}
                </label>
                <input
                  type="file"
                  accept=".json,.pdf"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f)
                      run(async () => {
                        F("");
                        N("");
                        if (f.size > 5000000) throw Error("5 MB");
                        if (f.name.toLowerCase().endsWith(".json"))
                          F(
                            JSON.stringify(JSON.parse(await f.text()), null, 2),
                          );
                        else {
                          const r = await api("pdf?assist=" + assist, f);
                          N([...r.warnings, r.hint].join("\n"));
                          if (r.rows.length)
                            F(
                              JSON.stringify(
                                {
                                  ...p,
                                  modules: [
                                    ...r.rows.map((m: Mod) => ({
                                      ...m,
                                      source:
                                        f.name.slice(0, 40) + " " + m.source,
                                      term: p.current,
                                    })),
                                    ...mods,
                                  ],
                                },
                                null,
                                2,
                              ),
                            );
                        }
                      });
                  }}
                />
                {notes && <pre>{notes}</pre>}
                {draft && (
                  <>
                    <textarea
                      aria-label="JSON"
                      rows={12}
                      value={draft}
                      onChange={(e) => F(e.target.value)}
                    />
                    <button
                      disabled={busy}
                      className="primary"
                      onClick={() => run(() => save(JSON.parse(draft), true))}
                    >
                      {t("Confirm as new scenario", "Als Szenario bestätigen")}
                    </button>
                  </>
                )}
              </>
            )}
            {busy && <p>…</p>}
            {error && <p role="alert">{error}</p>}
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
