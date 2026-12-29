# University OS

**What happens to next semester if you have to retake a course?** University OS lets you try that change in a copy of your degree plan. You can see which courses depend on the result, how many credits you still need, and where a retake might fit.

[Quick start](#quick-start) · [Try the demo](#try-the-demo) · [Technical guide](docs/guide.md) · [All links](LINKS.md) · [MIT license](LICENSE)

![University OS showing 60 of 180 ECTS earned and three semesters of computer science modules](docs/dashboard.png)

The demo follows a computer science student at Nordheim University, a fictional school. You can switch between English and German in the sidebar. The planner runs on your computer without an account or an AI key.

## Quick start

Install [Docker](https://docs.docker.com/get-started/get-docker/), unzip the project, and open a terminal in the folder containing the Dockerfile. Run these commands one at a time.

```sh
docker build -t university-os .
docker run --rm -p 127.0.0.1:8000:8000 -v university-data:/data university-os
```

Open **[University OS](http://127.0.0.1:8000/)** once the server starts. Press Ctrl+C to stop it. The named volume keeps your plans between runs. Next time, only run the second command.

Prefer a local Python environment? Follow [Run from source](#run-from-source).

## Try the demo

1. Open **Scenarios → New scenario** and name the copy “Transfer credits”.
2. In semester 3, open **CS301** and set its status to **Recognized**. Save the change. The remaining balance drops from **120 to 114 ECTS**.
3. Switch back to the main plan. It still shows 120 ECTS remaining.
4. Make a second copy and mark CS301 as **Failed**. Open **Requirements** to see why CS401 is now affected.
5. Choose **Optimize plan → Preview**. Check where the retake lands before you save. Active courses stay fixed, so a full semester can push the retake into a later term.

You can also export upcoming deadlines from **Calendar** as an ICS file. [See the mobile layout](docs/mobile.png).

## Bring your own degree

| What you have | Where to start |
| --- | --- |
| A course list or spreadsheet | Use the [example JSON](docs/example.json) as a template. Set the required elective credits and replace the demo modules. Import the file as a new scenario. |
| A PDF with structured course rows | Try the [sample PDF](docs/sample.pdf) first. Review the proposed rows, page references and warnings before saving. PDF rows are added to a copy of the active plan. |
| A handbook written in prose | Enter confirmed rules manually. The importer flags unmatched text for review. It cannot reliably interpret free-form regulations or read scanned pages. |

A confidence score tells you how a row was captured. A 90% match means the row fits the expected format. It says nothing about whether the rule applies to your particular degree. Check the [input format and limits](docs/guide.md#document-contract-and-privacy) before relying on the result.

## How planning works

The planner counts passed and recognized credits, checks prerequisites and flags timetable clashes. It then uses OR-Tools to look for an early finish while balancing workload and keeping courses close to your preferred semesters.

If a preview fails, check **Requirements** first. For example, the demo has 30 ECTS of active courses. A cap of 24 ECTS leaves no feasible schedule until you change the cap or move an active course back to **Planned**.

The [technical guide](docs/guide.md) explains the dependency graph, solver, API and supported exam rules.

## Privacy and scope

Run University OS on a trusted computer and keep the server bound to localhost. Everyone with access to the server can see and edit all plans. SQLite stores saved plans and source excerpts without encryption. Export a copy from **Documents → JSON** before making large changes.

PDFs are processed in memory. An optional AI integration can suggest questions about unclear passages. It only sends excerpts when you configure a provider and opt in during import. The provider cannot change a plan.

A zero credit balance is a useful milestone. Your examination office makes the final decision on graduation eligibility.

## Run from source

Install [Python 3.12](https://www.python.org/downloads/) and [Node.js 24](https://nodejs.org/en/download). From the project root on macOS or Linux, run

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
python -m pytest -q
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

On Windows PowerShell, replace the first two commands with `py -3.12 -m venv .venv` and `.\\.venv\\Scripts\\Activate.ps1`. Rebuild after frontend changes. The default database is `plans.sqlite`. Set `DB` to choose another path.

[Open the app](http://127.0.0.1:8000/) · [Browse the API](http://127.0.0.1:8000/docs) · [Read the test report](docs/tests.txt)

## Contributing

A useful first contribution is a small fictional course example that exposes a planning mistake. Include the outcome you expected and the one you saw. Please leave student records and private handbooks out of issues and pull requests.

See [CONTRIBUTING.md](CONTRIBUTING.md) for browser tests and the release workflow. University OS is available under the [MIT license](LICENSE).
