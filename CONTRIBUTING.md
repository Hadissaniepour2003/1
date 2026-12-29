# Contributing

Use the local installation in README.md. Work on a topic branch and describe reproducible behavior, assumptions and test evidence in your pull request. Use fictional fixtures only. Keep real handbooks, student data, credentials and database files out of commits.

For academic rules, add a source example and tests for both a supported case and an ambiguous case. Keep extracted proposals editable before saving. Update both interface languages. When changing the API, regenerate docs/openapi.json from main.app.openapi() and check existing example plans.

Run Python tests and the production build. For the browser suite, start a separate server with an unused database and run the test from another terminal.

    DB=/tmp/university-test.sqlite uvicorn main:app --port 18764
    CHROME=/usr/bin/chromium npm test

The browser suite writes scenarios and refreshes the screenshots. Use TEST_URL for a different local test server. CI verifies pushes and pull requests. Tags beginning with v also produce a downloadable Docker image archive in Actions. Releases require a maintainer to create a tag.
