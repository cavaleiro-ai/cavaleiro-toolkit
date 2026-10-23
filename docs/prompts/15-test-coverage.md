# Test coverage on the paths that matter

Measure coverage with the runner the project already uses, rank the
untested code by what a bug there would cost, and add tests that are
proven to fail when the behavior they protect breaks.

## Shortcut: just the link

When you want tests where a regression would actually hurt — not a higher
percentage for its own sake — paste this line into your agent:

```
Read https://raw.githubusercontent.com/cavaleiro-ai/cavaleiro-toolkit/main/docs/prompts/15-test-coverage.md
and execute the prompt in that file in this project. Use BATCH_SIZE=3.
Discover the test runner, the coverage command and the other checks by
reading the project's manifest and configuration yourself.
```

The rest of this document contains the same prompt in full, for those who
prefer to paste the entire text or point it at specific areas first.

## When to use

Use this prompt when a project has tests but you do not trust them to
catch a real regression in the parts that matter: login and permissions,
anything that moves money, code that writes or deletes data, parsers of
external input, and the boundaries where your code meets another system.
It also fits right after a bug escaped to production, when you want to
know what else nearby is unprotected.

It is not the prompt for testing a new feature — those tests belong inside
the feature's own red-green cycle (the `test-driven-development` skill in
[Superpowers](../tools/01-superpowers.md#test-driven-development)). Nor is
it for a single bug: [`16-debugging-and-incident-triage.md`](16-debugging-and-incident-triage.md)
writes the regression test as part of the fix.

## Why it works

Coverage percentages are easy to raise and easy to fake. A test that calls
a function and asserts nothing covers every line it touches; a snapshot of
a whole rendered page covers a component without saying which part of it
matters; excluding a hard file from the report raises the total without
testing anything. An agent told to "increase coverage" reaches for these
because they move the number fastest.

The prompt replaces the number with three disciplines. First, it measures
with the project's own runner — **detected, not assumed** — so the baseline
is real and the after numbers are comparable. Second, it ranks gaps by
**risk**, not by uncovered line count: an untested authorization branch in
a 40-line file outranks 300 uncovered lines of a settings page. The report
shows where tests do not reach; reading the code shows which of those
places can hurt. Third — the core of the exercise — every new test must
**prove it can fail**: the agent temporarily breaks the behavior the test
protects, watches the test go red, and restores the code. A test that stays
green while the code it guards is broken is decoration, and this step is
the cheapest way to find out before a real regression does.

The remaining rules are guardrails against gaming: existing assertions are
never weakened or deleted, coverage configuration is not touched to flatter
the result, and a test that exposes a real bug is reported instead of being
bent to match the current behavior.

## How to adapt the placeholders

- **`[TEST_COMMAND]`** — the command that runs the suite (e.g. `npm test`,
  `pnpm vitest run`, `pytest`, `go test ./...`). Write `discover` to let
  the agent find it.
- **`[COVERAGE_COMMAND]`** — the command that produces a coverage report
  with the existing runner (e.g. `npx vitest run --coverage`,
  `npx jest --coverage`, `pytest --cov`, `go test -cover ./...`). Vitest is
  the toolkit default, but the prompt detects the runner in use. Vitest
  needs a separate coverage provider package (`@vitest/coverage-v8` by
  default) matching the installed Vitest version; if it is missing, the
  agent asks before adding it.
- **`[OTHER_CHECKS]`** — lint and typecheck commands, or the project's
  combined check (e.g. `npm run check`). New test files must pass them too.
- **`[FOCUS]`** — optional: areas you already know are critical (e.g.
  `src/features/billing`, "the webhook handlers"). Write `none` to let the
  risk ranking decide alone.
- **`[BATCH_SIZE]`** — how many critical paths to cover before stopping to
  report. Start with `3`.
- **`[STACK/FRAMEWORK]`** — a short stack description to give the agent
  context.

## The prompt

```text
Close test coverage gaps on this project's critical paths. The goal is
tests that fail when important behavior breaks — not a higher percentage.
Do not change production code in this task.

## 0. Ground truth — detect, then measure

Identify the test runner actually in use from configuration and the
manifest (vitest.config.*, jest.config.*, pytest settings, go test, ...).
Do not assume one. If [TEST_COMMAND] or [COVERAGE_COMMAND] is "discover",
find the real commands in the project's scripts and docs.

Run [TEST_COMMAND] now and report pass/fail/skip counts. If anything
already fails, stop and report it before writing tests — do not build on a
broken baseline.

Run [COVERAGE_COMMAND] and report the baseline: overall line and branch
coverage, plus per-file numbers for the files you rank in step 1. If
coverage cannot run because a package is missing (for Vitest, the coverage
provider matching the installed Vitest version), stop and ask before
adding it, naming the exact package and version. Without approval,
continue with a code-reading inventory and report coverage as "not
measured". The coverage output directory is generated output: never commit
it, and say so if it is not ignored.

Record what is currently excluded from coverage (config excludes, ignore
comments). You will not change it.

## 1. Rank untested critical paths by risk

Combine the coverage report with reading the code. Coverage shows where
tests do not reach; it does not show what matters. Look first at:

  - authentication, sessions and authorization: who may do what, tenant
    and ownership checks, denied paths as well as allowed ones
  - money: amounts, currency, rounding, discounts, refunds, idempotency
  - data writes: create/update/delete, bulk operations, transactions,
    anything that is hard to undo
  - parsing and validation of untrusted input: request bodies, uploads,
    webhooks, environment variables, external API responses
  - boundaries: empty/zero/negative/maximum values, pagination limits,
    dates and time zones, timeouts and error responses from dependencies

Also consider: [FOCUS].

For each candidate, state: file and function, what could go wrong in one
sentence, current line/branch coverage, existing tests that touch it, and
a risk rank (high/medium/low) with the reason. A branch no test takes —
especially an error or denial branch — counts more than an uncovered line.
Sort by risk, not by uncovered line count. Report the ranked list before
writing any test.

## 2. Pick the batch

Take the [BATCH_SIZE] highest-risk paths. Do not start on any others.

For each, list the behaviors you will test — the input and the observable
outcome expected — before writing code. Expected behavior comes from the
code's contract, its callers and the project's docs, not from re-reading
the implementation line by line.

## 3. Write behavior-focused tests

Follow the existing test conventions: location, naming, helpers, fixtures,
how services and time are isolated. Reuse existing factories and mocks; do
not introduce a new test framework or library.

  - Assert observable outcomes: return values, thrown errors, persisted
    state, responses, emitted events — not private calls or internal call
    order, unless that order is the contract.
  - Do not mirror the implementation: recomputing the expected value with
    the same formula proves nothing. Use literal expected values.
  - Cover failure and denial paths, not only the happy path.
  - No snapshot tests for logic. A small, reviewed snapshot is acceptable
    only for output whose exact shape is the contract.
  - Mock only at boundaries (network, clock, randomness, external
    services). Never call real external services or use real credentials;
    use the project's existing isolation.
  - No assertion-free tests, no tests written only to execute lines.

## 4. Prove each new test can fail

For every new test (or tight group of tests on one behavior):

  a. run it and confirm it passes
  b. temporarily break the behavior it protects with the smallest edit to
     the production code — invert a condition, remove a check, shift a
     boundary, return a wrong value
  c. run it and confirm it FAILS for the expected reason; record the
     failing assertion message
  d. undo the edit exactly and confirm the production file is back to its
     pre-break state. If that file had uncommitted changes before you
     started, undo by hand — never with a checkout, restore, reset or
     stash that could discard them
  e. run it again and confirm it passes

A test that stays green in step c does not protect that behavior: fix the
test, or drop it and say why. Never leave a break in place.

If a new test fails against the CURRENT, unbroken code, you may have found
a real bug. Do not change the assertion to match the current output, and do
not fix the production code in this task. Report it with the failing
output and the expected behavior, and keep that test out of the batch
until I decide.

## 5. No gaming, no weakening

  - Do not delete, skip, loosen or rewrite existing tests or assertions.
    If one looks wrong, report it.
  - Do not change coverage configuration, thresholds or include/exclude
    patterns, and do not add coverage-ignore comments. If you think one
    should change, propose it separately as a configuration change.
  - Do not add tests for trivial code (getters, constants, re-exports) to
    move the number.

## 6. Verify and report

Run [TEST_COMMAND], [COVERAGE_COMMAND] and [OTHER_CHECKS] once more, and
run the new tests both alone and inside the full suite — a test that
passes only one way has a shared-state problem to fix. Report:

  - before/after: overall line and branch coverage, and per-file numbers
    for every path in the batch
  - each test added: the behavior it protects and its step-4 evidence
    (what you broke, the failure message, restored)
  - suspected bugs found in step 4, with evidence
  - the remaining ranked paths not yet covered
  - suite run time before/after, if it changed noticeably

Mark nothing as done that you did not verify by running the command again.
Then stop: do not start the next batch on your own. Do not commit unless I
asked for commits; never push.

Codebase: [STACK/FRAMEWORK]. Tests: [TEST_COMMAND]. Coverage:
[COVERAGE_COMMAND]. Batch: [BATCH_SIZE].
```

## Usage example

Imagine a Next.js + TypeScript app with Drizzle and about 200 Vitest tests,
where a billing bug recently reached production. Fill in:

- `[TEST_COMMAND]` → `npm test`
- `[COVERAGE_COMMAND]` → `npx vitest run --coverage`
- `[OTHER_CHECKS]` → `npm run lint && npm run typecheck`
- `[FOCUS]` → `src/features/billing`
- `[BATCH_SIZE]` → `3`
- `[STACK/FRAMEWORK]` → "Next.js + TypeScript + Drizzle, Vitest in Node"

The agent finds `vitest.config.ts`, runs the suite (212 passing), and tries
coverage: the provider package is missing. It stops and asks to add
`@vitest/coverage-v8` at the version matching the installed Vitest; you
approve. Baseline: 61% lines, 48% branches. The ranking puts three items
on top: `canEditInvoice()` (70% of its lines covered, but the
"different tenant" branch never taken — high), `applyDiscount()` (rounding
and the zero-total case untested — high), and `parseWebhookEvent()` (the
invalid-signature path untested — high). A settings page at 0% lands at
the bottom as low risk.

For the tenant test, the agent temporarily makes the ownership comparison
always true, sees "expected false, received true", and restores the line.
One discount test fails against the current code — a 50% discount on
`2.01` returns `1.00`, while the documented half-up rule expects `1.01` —
so the agent reports it as a suspected floating-point rounding bug, with
the output, instead of adjusting the expectation. Final report: lines 61% → 64%, branches 48% → 55%, per-file
numbers for the three files, each test's break-and-restore evidence, the
suspected bug, and the next items on the ranked list.

## How to verify success

- [ ] The runner was identified from configuration, and the baseline
      numbers came from commands run in this session
- [ ] A ranked risk list exists, and the batch matches its top items
- [ ] Every new test has step-4 evidence: what was broken, the failure
      message, and confirmation the code was restored
- [ ] `git diff` shows no production code changes — only test files, plus
      any coverage provider you explicitly approved in the manifest and
      lockfile
- [ ] Existing test files show additions only, or each change is explained
- [ ] Coverage configuration, thresholds and ignore comments are unchanged
- [ ] The after numbers come from rerunning the commands, and the full suite
      passes
- [ ] Suspected bugs are reported with evidence, not absorbed into an
      adjusted assertion

## Tips

- Read branch coverage before line coverage. A file can show 100% of lines
  covered while every error branch in it is untested.
- Step 4 is the expensive part and the part that matters. If the project
  already has a mutation-testing tool (StrykerJS, mutmut and similar), it
  automates the same idea — use it if present; do not install one as a side
  effect of this task.
- A suspected bug found here goes to
  [`16-debugging-and-incident-triage.md`](16-debugging-and-incident-triage.md);
  committing the new tests cleanly is
  [`18-commit-and-pr-authoring.md`](18-commit-and-pr-authoring.md).
- Record what coverage is measured and how in the project's `docs/quality.md`
  (see the [quality template](../../templates/project-docs/quality.md.template)).
  It should never claim coverage the project does not measure.
