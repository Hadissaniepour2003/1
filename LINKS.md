# University OS link directory

[Start with the README](README.md) · [Installation](README.md#quick-start) · [Demo walkthrough](README.md#try-the-demo) · [Run from source](README.md#run-from-source)

## Open the running app

These addresses work on your computer after you start University OS on port 8000. They are private local addresses.

| Link | Purpose |
| --- | --- |
| [Dashboard](http://127.0.0.1:8000/) | Plan semesters and explore scenarios |
| [Swagger UI](http://127.0.0.1:8000/docs) | Inspect requests and responses |
| [ReDoc](http://127.0.0.1:8000/redoc) | Read the API reference |
| [Live OpenAPI JSON](http://127.0.0.1:8000/openapi.json) | Load the schema into an API client |
| [Saved plans](http://127.0.0.1:8000/api/plans) | Inspect all local scenarios as JSON. Keep this data private. |

## Included in this download

- [Desktop screenshot](docs/dashboard.png) and [mobile screenshot](docs/mobile.png)
- [Sample degree JSON](docs/example.json) and [sample module PDF](docs/sample.pdf)
- [Architecture diagrams](docs/guide.md#architecture), [import rules and AI settings](docs/guide.md#document-contract-and-privacy), [deployment limits](docs/guide.md#deployment-boundaries)
- [API examples](docs/guide.md#http-api) and [offline OpenAPI schema](docs/openapi.json)
- [Test results](docs/tests.txt), [planner tests](test_planner.py), [API tests](test_api.py), [browser tests](browser.mjs)
- [Contribution guide](CONTRIBUTING.md), [GitHub Actions workflow](.github/workflows/ci.yml), [MIT license](LICENSE)

## Find the code

| Area | Files |
| --- | --- |
| Interface | [React dashboard](main.tsx), [campus illustration](campus.tsx), [styles](style.css), [HTML](index.html) |
| Backend | [API and storage](main.py), [planner](planner.py), [PDF extraction](imports.py), [demo data](demo.py) |
| Build | [Dockerfile](Dockerfile), [Python dependencies](requirements.txt), [Node scripts](package.json), [dependency lock](package-lock.json) |

## Tools and official documentation

- Installation · [Docker](https://docs.docker.com/get-started/get-docker/) · [Python](https://www.python.org/downloads/) · [Node.js](https://nodejs.org/en/download) · [Git](https://git-scm.com/downloads)
- Frontend · [React](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/docs/) · [Vite](https://vite.dev/guide/) · [Lucide](https://lucide.dev/) · [Inter](https://rsms.me/inter/)
- Backend · [FastAPI](https://fastapi.tiangolo.com/) · [Pydantic](https://docs.pydantic.dev/latest/) · [SQLite](https://www.sqlite.org/docs.html) · [pypdf](https://pypdf.readthedocs.io/en/stable/) · [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver)
- Testing · [pytest](https://docs.pytest.org/en/stable/) · [Playwright](https://playwright.dev/docs/intro) · [GitHub Actions](https://docs.github.com/en/actions)

## Put your copy on GitHub

1. Extract the ZIP. Open the inner folder where README.md and LICENSE sit together.
2. [Create an empty repository](https://github.com/new). Leave the automatic README, license and gitignore options unchecked because these files are already included.
3. Follow [GitHub’s instructions for adding local code](https://docs.github.com/en/get-started/start-your-journey/uploading-a-project-to-github). Push the folder contents, including the hidden .github directory. Keep README.md at the repository root.
4. Check the rendered screenshots and open the repository’s Actions tab. [Use GitHub Issues](https://docs.github.com/en/issues) if you want feedback. [Create a release](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) when you are ready.

The documentation uses relative links so it works under your own GitHub account without editing a repository URL.
