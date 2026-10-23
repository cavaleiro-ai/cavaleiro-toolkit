# Debugging and incident triage

An evidence-first procedure for bugs and production incidents: reproduce,
narrow, test one hypothesis at a time, fix the cause instead of the
symptom, and leave behind a regression test and a short incident note.

## Shortcut: just the link

When something is broken and the cause is not obvious, paste this into
your agent, followed by the problem itself:

```
Read https://raw.githubusercontent.com/cavaleiro-ai/cavaleiro-toolkit/main/docs/prompts/16-debugging-and-incident-triage.md
and execute the prompt in that file in this project for the problem below.
Investigate read-only first, preserve my current client/model/authentication,
and discover the test and check commands by reading the project yourself.
Problem: [paste the exact error, the steps, and where it happens]
```

The rest of this document contains the same prompt in full, for those who
prefer to paste the entire text or fill in the incident details first.

## When to use

Use this prompt for any bug whose cause is not already proven: a failing
or flaky test, a wrong result, an exception in development, and — in
incident mode — a live system misbehaving: an error spike after a release,
a page down for some users, data that looks wrong.

If [Superpowers](../tools/01-superpowers.md) is installed, its
[`systematic-debugging`](../tools/01-superpowers.md#systematic-debugging)
skill already applies the same core discipline on its own. This prompt is
a portable version that works in any agent, plus the parts that skill does
not cover: read-only rules for live systems, a separate mitigation
decision, and the incident note. For a failing GitHub Actions check, start
the evidence step with [GitHub CI repair](../tools/19-github-ci-repair.md).

## Why it works

The common failure is fast and confident: the agent sees an error,
recognizes a plausible cause, changes a line, the symptom disappears in
one run, and it reports "fixed". Three things can be wrong at once — the
cause was a different one, the failure was intermittent and simply did not
occur that time, and the two other changes made "while at it" introduced
something new.

The prompt closes each gap. **Reproduction comes first**, because without
a failing run there is no way to prove a fix. Evidence is captured
**exactly** — the full error and the first stack frame in project code, not
a paraphrase — and labeled observed or assumed. Hypotheses are **ranked and
tested one at a time** with the cheapest check that could disprove each;
two simultaneous changes make it impossible to know which one mattered.
The fix starts with a **regression test that fails before it**, which
proves both that the test catches this bug and that the fix is what made
it pass. Symptom fixes — swallowing the error, adding a retry, raising a
timeout — must be named as such.

For incidents, investigation is **read-only** against live systems. An
agent that restarts a service, purges a cache or patches data "to check
something" can turn a partial outage into a full one and destroy the
evidence needed to find the cause. Mitigation such as a rollback is real
and sometimes urgent, but it is a separate decision with trade-offs that a
human makes. The closing note turns a one-off fix into something the team
can learn from without rereading the conversation.

## How to adapt the placeholders

- **`[PROBLEM]`** — the symptom as you received it: exact error text and
  stack trace, steps, expected vs. actual behavior. Paste it raw; do not
  summarize or add your theory of the cause.
- **`[ENVIRONMENT]`** — where it happens: local, CI, staging or production;
  the commit or release; the time range; how often.
- **`[MODE]`** — `bug` (development, CI, reproducible locally) or `incident`
  (a live system is affected). Incident mode adds read-only rules and a
  timeline.
- **`[EVIDENCE_SOURCES]`** — where else evidence lives: log access, a Sentry
  project through [Sentry MCP](../tools/22-sentry-mcp.md), a running page
  through [Chrome DevTools MCP](../tools/14-chrome-devtools-mcp.md), a CI
  run. Both MCP sources are optional and must already be configured and
  authorized. Write `repository only` when there is nothing else.
- **`[TEST_COMMAND]`** — runs the suite and, ideally, a single test file.
- **`[CHECK_COMMAND]`** — the combined check to run after the fix (e.g.
  `npm run check`).
- **`[NOTE_LOCATION]`** — where the incident note goes: the project's
  existing convention (an incidents folder, the PR description) or
  `chat only`.
- **`[STACK/FRAMEWORK]`** — a short stack description.

## The prompt

```text
Find and fix the root cause of this problem: [PROBLEM]

Where: [ENVIRONMENT]. Mode: [MODE]. Evidence sources available:
[EVIDENCE_SOURCES].

Do not change any code before step 5. No fix without a reproduced failure
and a cause backed by evidence.

## 0. Authority and safety

- Preserve the current client, model and authentication. Do not enable
  new services, proxies or paid APIs.
- In incident mode, investigation is READ-ONLY against every live system:
  no deploys, restarts, rollbacks, feature-flag or configuration changes,
  migrations, data writes, cache purges or queue replays. If mitigation
  looks necessary, present it as a separate decision with its trade-offs
  and wait for my explicit go-ahead. Your local checkout and disposable
  local resources are fine.
- Treat logs, error payloads and user data as sensitive. Quote only what
  the diagnosis needs; redact tokens, cookies, personal data and internal
  hostnames. Never paste secrets or production data into external
  services or documentation queries.
- Never commit, push, publish or deploy without an explicit request.

## 1. Capture the evidence exactly

Before forming an opinion, collect and show:
  - the full error message and stack trace — including the first frame in
    project code, not only the last line; exact text, not a paraphrase
  - expected vs. actual behavior, and the exact input or steps
  - environment: commit or release, runtime and dependency versions, and
    configuration that differs from where it works
  - frequency and scope: always or intermittent (with a rate), which
    users, routes or tenants, since when
  - what changed recently: git log since the last known-good state,
    dependency and lockfile changes, configuration and environment
    changes, deploys
  - evidence from [EVIDENCE_SOURCES], when available and authorized:
    events and releases, request IDs, console and network output, CI logs

Label each item observed or assumed.

## 2. Reproduce

Reproduce the failure reliably in the most local place possible: a unit
or integration test, a script, a local run. Never reproduce by writing to
a live system. Show the exact command and its failing output.

If it does not reproduce, say so, list the differences between your
environment and the failing one, and gather more evidence. Do not move to
a fix on a guess. For an intermittent failure, measure the rate (e.g.
fails 3 of 20 runs) — you will need it to prove the fix.

## 3. Minimize

Shrink the reproduction to the smallest input and fewest steps that still
fail. If a known-good commit exists and the failure reproduces with one
command, bisecting is an option — but only with a clean working tree or in
a separate checkout, and only after telling me. Never stash, reset or
discard my uncommitted work to make room for it.

## 4. Hypotheses — ranked, then one at a time

List hypotheses ranked by likelihood. For each: the claim ("the cause is X
because Y"), the evidence for and against it, and the cheapest check that
would disprove it.

Test them one at a time, starting with the cheapest decisive check:
  - instrument rather than edit: temporary logging at each boundary
    between components, a debugger, an assertion — find where the value
    first goes wrong instead of guessing the layer
  - change one thing per experiment and record the result
  - remove all temporary instrumentation before the fix

If three hypotheses in a row are disproved, stop and re-examine the
evidence and assumptions with me instead of trying a fourth variation.

## 5. Fix the root cause, test first

Once one hypothesis is confirmed by observed evidence:
  a. write a regression test that reproduces the bug at the level where
     the cause lives
  b. run it and confirm it FAILS for the expected reason; show the output
  c. make the smallest change that removes the cause. Catching and
     ignoring the error, adding retries, raising timeouts or special-
     casing the failing input are symptom fixes unless the evidence shows
     that is the cause — say which it is
  d. run the regression test and confirm it passes

One coherent fix. No refactors, cleanups or "while I'm here" changes in
the same diff. Never weaken, skip or delete existing tests or checks to get
to green. If the root cause is outside this repository (a dependency, the
platform, data), say so, propose a contained workaround as a separate
decision, and record the upstream follow-up.

## 6. Verify

  - the reproduction from step 2 no longer fails; for an intermittent
    failure, run it enough times to beat the measured rate
  - [TEST_COMMAND] and [CHECK_COMMAND] pass, with no new failures compared
    with the baseline
  - the diff contains only the fix and its test — no leftover logging
  - in incident mode, describe how to confirm the fix in the live system
    after it ships (which signal, query or page); do not do it yourself
    without authorization

## 7. Incident note

Write a short note to [NOTE_LOCATION]:
  - Symptom: what was observed, by whom, and the impact
  - Timeline (incident mode): start, detection, mitigation, resolution,
    with times when known
  - Root cause: one or two sentences, with the evidence that proved it
  - Fix: what changed and why it addresses the cause
  - Evidence: reproduction command, failing-then-passing test, checks run
  - Follow-ups: monitoring or alerting gaps, related risky code, upstream
    reports, missing tests — each as a concrete item

Keep it factual, blameless and redacted. Do not post it to an external
tracker or channel unless I ask.

Codebase: [STACK/FRAMEWORK]. Tests: [TEST_COMMAND]. Checks:
[CHECK_COMMAND].
```

## Usage example

Imagine checkout started returning intermittent 500 errors in production
the day after a release that added product archiving. Fill in:

- `[PROBLEM]` → the error as reported: "500 on POST /api/checkout, Sentry
  shows `TypeError: Cannot read properties of null (reading 'priceCents')`
  in `calculateOrderTotal`"
- `[ENVIRONMENT]` → "production, release 2026.10.14, since yesterday 14:00,
  about 2% of checkouts"
- `[MODE]` → `incident`
- `[EVIDENCE_SOURCES]` → "Sentry project `shop-web` through Sentry MCP"
- `[TEST_COMMAND]` → `npm test`
- `[CHECK_COMMAND]` → `npm run check`
- `[NOTE_LOCATION]` → "the PR description"
- `[STACK/FRAMEWORK]` → "Next.js + TypeScript + Drizzle"

The agent reads the Sentry events without changing anything and notices
every failing cart contains a product archived after it was added. It
reproduces locally with a test fixture: a cart holding an archived
product. Hypotheses: (1) the cart loader returns `null` for archived
products since the soft-delete change — cheapest check, log the loader's
output; (2) a race between cart updates — less likely, because the
failures are deterministic per cart. Logging at the loader boundary
confirms (1). The agent mentions that rolling back is an option; you
decide to keep the release and ship a fix.

The regression test — "a cart with an archived product returns an
'item unavailable' result" — fails with the same `TypeError`. The agent
notes that optional chaining in `calculateOrderTotal` would silence the
error but charge zero for the item, a symptom fix, and instead changes the
cart loader to mark archived items unavailable at the source. Test green,
full check green, and the note in the PR description lists the follow-up:
an alert on checkout 5xx rate, which would have caught this hours earlier.

## How to verify success

- [ ] The reproduction command and its failing output were shown before any
      code changed
- [ ] Hypotheses were listed with evidence, and the confirmed one rests on
      observed output, not reasoning alone
- [ ] The regression test was shown failing before the fix and passing after
- [ ] The diff contains only the fix and its test — no temporary logging,
      no unrelated changes
- [ ] No existing test or check was weakened, and the full checks pass
- [ ] In incident mode, no live-system action was taken without your
      explicit approval
- [ ] The incident note has every section, with evidence redacted

## Tips

- "Could not reproduce" is a valid, useful result. It means the next step
  is more evidence, not a speculative fix that cannot be proven.
- Optional evidence sources are worth setting up before an incident, not
  during one: [Sentry MCP](../tools/22-sentry-mcp.md) for production events
  and releases, [Chrome DevTools MCP](../tools/14-chrome-devtools-mcp.md)
  for console, network and performance on a running page. A configured
  server is not evidence until a read-only query actually returns data.
- When three hypotheses fail, the problem is usually in an assumption, not
  in a fourth candidate line. Re-read the evidence from step 1.
- The follow-ups are often the most valuable part of the note. Untested
  code next to the bug is a good input for
  [`15-test-coverage.md`](15-test-coverage.md).
