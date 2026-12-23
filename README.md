# HRM Playwright BDD Framework

> **Playwright and Cucumber in TypeScript: the browser, the API and the steps that cross between them, with a trace attached to every failure.**

[![CI - Playwright Cucumber Suite](https://github.com/GeekingDEVIL/hrm-playwright-bdd-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/GeekingDEVIL/hrm-playwright-bdd-framework/actions/workflows/ci.yml)
[![Allure Report](https://img.shields.io/badge/Allure-report-orange?logo=qameta)](https://geekingdevil.github.io/hrm-playwright-bdd-framework/)
![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Cucumber](https://img.shields.io/badge/Cucumber-11-23D96C?logo=cucumber&logoColor=white)
![Node](https://img.shields.io/badge/Node-20%2B-339933?logo=node.js&logoColor=white)

<p align="center">
  <img src="docs/images/allure-overview.png" alt="Allure overview: 25 test cases, 100% passed, environment showing OrangeHRM demo, chromium, headless, Node 22" width="920">
</p>
<p align="center"><em>Allure overview from a full headless run: 25 examples, 100% passed, environment recorded</em></p>

<table>
  <tr>
    <td align="center"><img src="docs/images/allure-suites.png" alt="Allure suites list of all 25 scenarios with durations, every one passed" width="920"><br><em>Every scenario with its duration, including the data-driven login and navigation examples</em></td>
  </tr>
</table>

A **Playwright + TypeScript + Cucumber (BDD)** test automation framework for the [OrangeHRM open-source demo](https://opensource-demo.orangehrmlive.com/web/index.php/auth/login) that covers UI, API and hybrid (API → UI, UI → API) flows:

- **Playwright** for the browser (Chromium / Firefox / WebKit) and for API testing through `APIRequestContext`, authenticating against the real OrangeHRM login flow (CSRF token + session cookie)
- **Cucumber 11 / Gherkin** scenarios tagged `@ui`, `@api`, `@hybrid`, `@smoke`, `@regression`, `@negative`, run in **parallel workers**
- **TypeScript** with strict typing, ESLint and Prettier
- **Page Object Model** with web-first assertions, no hard sleeps
- **Allure** reporting (steps, request/response attachments, screenshots on failure, environment info) plus Cucumber HTML / JSON / JUnit and Playwright **traces** for failed scenarios
- **GitHub Actions** pipeline: lint + type-check, smoke on pull requests, full regression on `main` and nightly, Allure report with history published to GitHub Pages

## At a glance

| | |
| --- | --- |
| **What** | BDD regression suite for the OrangeHRM open-source demo: UI through Playwright, API through APIRequestContext, hybrid flows through both |
| **Key numbers** | 17 scenarios expanding to 25 examples, 100% green in 4m 24s with two parallel workers |
| **Stack** | Playwright 1.66 · TypeScript 5.7 · Cucumber 11 · Allure · GitHub Actions |
| **What it proves** | Typed page objects, a shared world per scenario, retries and reruns from a rerun file, traces and screenshots only when something fails |
| **Run it** | `npm ci && npm test` then `npm run allure:serve` |

## Contents

- [Project layout](#project-layout)
- [What is covered](#what-is-covered)
- [Running locally](#running-locally)
- [CI/CD](#cicd)
- [Design notes](#design-notes)
- [Author](#author)
- [Part of the QA engineering portfolio](#part-of-the-qa-engineering-portfolio)

## Project layout

```
.
├── .github/workflows/ci.yml       # CI pipeline (lint -> test -> Allure -> GitHub Pages)
├── cucumber.js                    # Cucumber profiles, formatters, parallelism, tags
├── features
│   ├── ui/                        # login, dashboard, pim_employee
│   ├── api/                       # employees_api, users_api
│   └── hybrid/                    # employee_lifecycle (API + UI)
└── src
    ├── api/                       # ApiClient (session auth), EmployeeService, UserService
    ├── config/env.ts              # Runtime config + all routes in one place
    ├── pages/                     # BasePage, LoginPage, DashboardPage, PimPage
    ├── steps/                     # login, dashboard, pim, api step definitions
    ├── support/
    │   ├── world.ts               # Scenario-scoped state (browser, API, test data)
    │   └── hooks.ts               # Browser lifecycle, tracing, screenshots, data cleanup
    └── utils/                     # logger, test-data generator, response contracts
```

## What is covered

| Layer  | Feature                                | Scenarios |
|--------|----------------------------------------|-----------|
| UI     | Login (valid, invalid, empty, logout)  | 4 (+ outline rows) |
| UI     | Dashboard widgets, side-menu navigation, menu search | 3 (+ outline rows) |
| UI     | PIM: add employee, search by id        | 2 |
| API    | PIM employees: list, CRUD, validation, invalid parameter | 4 |
| API    | Admin users: list + contract, unauthenticated | 2 |
| Hybrid | Create via API → verify in UI; add via UI → verify via API | 2 |

## Running locally

Prerequisites: Node.js 20+.

```bash
npm ci
npx playwright install --with-deps chromium   # once

npm test                     # full suite (default tags: not @wip), 2 parallel workers
npm run test:smoke           # @smoke only
npm run test:api             # API scenarios only
npm run test:ui              # UI scenarios only
npm run test:headed          # watch the browser
npm run test:rerun           # re-run the scenarios that failed last time

# Any tag expression / browser / parallelism
TAGS="@regression and not @pim" BROWSER=firefox PARALLEL=4 npm test
```

Configuration comes from environment variables or a `.env` file (see `.env.example`): `BASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `BROWSER`, `HEADLESS`, `SLOW_MO`, `PARALLEL`, `RETRY`, `TAGS`, `API_CLEANUP`.

### Reports

```bash
npm run allure:serve         # generate + open the Allure report
open reports/cucumber-report.html
npx playwright show-trace reports/traces/<scenario>.zip   # trace of a failed scenario
```

Formatters (Allure, HTML, JSON, JUnit, rerun) are configured in `cucumber.js`. Passing `--format` on the command line
**replaces** that list, so prefer `TAGS=... npm test` or `--profile ci` over ad-hoc `--format` flags, or the Allure
results will not be written.

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request to `main`, nightly at 03:30 UTC, and on demand with a custom tag expression and browser.

1. **test** – `npm ci`, ESLint + `tsc --noEmit`, installs the Playwright browser, runs the Cucumber suite with the `ci` profile (1 retry), uploads Allure results, Cucumber reports, traces and videos, and publishes a JUnit summary on the run.
2. **allure-report** – merges history from the `gh-pages` branch, generates the Allure report and deploys it to GitHub Pages.

After the first run on `main`, enable **Settings → Pages → Deploy from branch → `gh-pages`** to make the live report available at the badge link above.

## Design notes

- **One place per concern**: locators only in page objects, routes and config only in `src/config/env.ts`.
- **Web-first assertions** (`expect(locator).toBeVisible()` etc.) and an explicit wait for OrangeHRM's loading spinner; no `waitForTimeout`.
- **Isolation on a shared demo** – unique employee ids per scenario, removed in the `After` hook when `API_CLEANUP=true`.
- **Parallel-safe** – one World, browser context and API request context per scenario.
- **Debuggable failures** – full-page screenshot, URL and a Playwright trace are attached to failed scenarios.

## Author

**Akash Jadon** · SDET / QA Automation Engineer · Greater Noida (Delhi NCR), India

[![LinkedIn](https://img.shields.io/badge/LinkedIn-akash--jadon-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/akash-jadon-708aa3144)
[![GitHub](https://img.shields.io/badge/GitHub-GeekingDEVIL-181717?logo=github&logoColor=white)](https://github.com/GeekingDEVIL)

Four-plus years owning end-to-end quality for fintech and crypto payment platforms (a self-hosted stablecoin payments
product, a crypto and NFT marketplace), five-plus in tech: UI, API, mobile and webhook automation with Playwright,
Selenium, Appium and Rest Assured, the CI pipelines and reports around them, and lately LLM safety evaluation. This
portfolio is how I work: every suite targets a real system, finds real defects, and ships with its pipeline and its report.

## Part of the QA engineering portfolio

Fifteen repositories, one system under test, one way of working. Each suite is built to find real defects and ships with its pipeline and its report.

| Area | Repository | What it shows |
| --- | --- | --- |
| UI & BDD | [hrm-hybrid-test-framework](https://github.com/GeekingDEVIL/hrm-hybrid-test-framework) | Selenium 4 + Rest Assured + Cucumber/TestNG hybrid suite on OrangeHRM, Allure with history in CI |
| UI & BDD | **hrm-playwright-bdd-framework** (this repo) | Playwright + TypeScript + Cucumber BDD suite: UI, API and hybrid flows, traces on failure |
| UI & BDD | [mobile-appium-framework](https://github.com/GeekingDEVIL/mobile-appium-framework) | One screen model, two drivers: Android emulator, iOS simulator and device farms from one suite |
| UI & BDD | [selenium-grid-k8s-pipeline](https://github.com/GeekingDEVIL/selenium-grid-k8s-pipeline) | Selenium Grid on Kubernetes, nodes from zero with KEDA, timing-balanced shards, merged Allure |
| UI & BDD | [accessibility-visual-regression](https://github.com/GeekingDEVIL/accessibility-visual-regression) | axe + keyboard + ARIA + visual baselines, every check paired with a broken twin that must fail |
| System under test | [fintech-payments-sandbox](https://github.com/GeekingDEVIL/fintech-payments-sandbox) | Payments backend built to be tested: ledger, idempotency keys, signed webhooks, fault injection |
| API & integration | [payments-api-automation](https://github.com/GeekingDEVIL/payments-api-automation) | 143 pytest tests, in-process webhook receiver, contract checks against the live OpenAPI document |
| API & integration | [contract-testing-pact](https://github.com/GeekingDEVIL/contract-testing-pact) | Consumer-driven contracts with Pact, a broker and can-i-deploy in CI, WireMock for the vendor |
| API & integration | [webhook-testing-toolkit](https://github.com/GeekingDEVIL/webhook-testing-toolkit) | TypeScript library + CLI that tests both sides of a webhook: Stripe, GitHub and Standard Webhooks signatures |
| API & integration | [api-security-testing](https://github.com/GeekingDEVIL/api-security-testing) | OWASP API Top 10 checks against a hardened target and a vulnerable twin, Schemathesis fuzzing |
| Performance & data | [k6-performance-testing](https://github.com/GeekingDEVIL/k6-performance-testing) | Seven workload models, SLOs as thresholds, baseline regression gate, Grafana dashboard |
| Performance & data | [database-testing-testcontainers](https://github.com/GeekingDEVIL/database-testing-testcontainers) | PostgreSQL ledger tests on three majors: migrations, constraints, races, query plans, reconciliation |
| AI quality | [llm-eval-harness](https://github.com/GeekingDEVIL/llm-eval-harness) | 61-case safety and accuracy eval with a regression gate, run offline in CI with fake personas |
| Process & tooling | [qa-engineering-playbook](https://github.com/GeekingDEVIL/qa-engineering-playbook) | Strategy, risk-based plan, traceability, bug reports and metrics, generated from one CSV source |
| Process & tooling | [test-automation-toolkit](https://github.com/GeekingDEVIL/test-automation-toolkit) | The same test helpers in TypeScript and Python, held equal by a golden parity file |

All repositories: <https://github.com/GeekingDEVIL?tab=repositories>
