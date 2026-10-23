# Safe dependency upgrades

Upgrade a project's dependencies in small, verified groups, with every
version change and its reason recorded — instead of one giant lockfile
diff that nobody can review or bisect.

## Shortcut: just the link

For routine maintenance, or after an audit flags advisories, paste this
line into your agent:

```
Read https://raw.githubusercontent.com/cavaleiro-ai/cavaleiro-toolkit/main/docs/prompts/17-dependency-upgrade.md
and execute the prompt in that file in this project. Use SCOPE=patch-and-minor
and record decisions in docs/setup.md. Discover the package manager from the
lockfile and the check and audit commands by reading the project yourself.
```

The rest of this document contains the same prompt in full, for those who
prefer to paste the entire text or choose a different scope.

## When to use

Use this prompt for regular dependency maintenance, when an audit reports
advisories, or before starting work that needs a newer version of
something already installed. It works for any package manager; the
examples use npm because the toolkit's projects do.

It is not for adding a new dependency — choosing one is a design decision,
better handled with [`04-brainstorm-to-plan.md`](04-brainstorm-to-plan.md).
Nor does it perform major migrations as a side effect: a major version
stops at a decision gate and, once approved, deserves its own planned
task. To update the toolkit's own components in a project (skills,
plugins, agent instructions), use
[`12-existing-project-setup.md`](12-existing-project-setup.md).

## Why it works

"Update everything" fails in a predictable way. Forty packages move in one
command, a forced audit fix pulls in a major, a test fails — and nobody can
tell which package caused it. Worse, nothing fails and a silent behavior
change ships.

The prompt makes every move small and attributable. The inventory comes
from the package manager, run now, not from memory. Classification by
semantic version separates routine patches from changes that can break
contracts. Release notes and current documentation — through
[Context7](../tools/12-context7.md) when available — are read **before**
touching code, so API changes are known in advance instead of discovered
through stack traces. Packages that must move together are grouped, and
**one group at a time** goes through the full canonical checks, so a
failure points at exactly one group.

The lockfile has **a single owner** because two processes resolving the
dependency tree at once produce a lockfile that matches neither. Forced
flags — `--force`, `--legacy-peer-deps`, overrides — are where real
incompatibilities hide, so each one needs a written reason and becomes a
visible decision. A major version is a migration with its own risk, so it
waits for an explicit decision. Auditing before and after measures the
security effect instead of asserting it, and recording versions and
reasons in `docs/setup.md` tells the next person why a package is held at
an older major.

## How to adapt the placeholders

- **`[PACKAGE_MANAGER]`** — `npm`, `pnpm`, `yarn`, `bun`, or `discover` to
  detect it from the lockfile. The prompt stops if more than one lockfile
  exists.
- **`[CHECK_COMMAND]`** — the full canonical check: lint, types, tests and
  build (e.g. `npm run check` in a toolkit project). A subset is not
  enough after an upgrade.
- **`[AUDIT_COMMAND]`** — the dependency audit, full and production-only
  where supported (e.g. `npm audit` and `npm audit --omit=dev`,
  `pnpm audit`, `yarn npm audit` on Yarn 2+, `pip-audit`).
- **`[SCOPE]`** — `security-only`, `patch-and-minor` (the default),
  `named: <packages>`, or `all-including-majors` (each major still goes
  through the decision gate).
- **`[DECISION_DOC]`** — where versions and decisions are recorded. The
  toolkit uses `docs/setup.md`.
- **`[STACK/FRAMEWORK]`** — a short stack description.

## The prompt

```text
Upgrade this project's dependencies safely: small coherent groups, the
full checks after each, every decision recorded. Scope: [SCOPE].

## 0. Ground truth — run these now

- Identify the package manager from the lockfile ([PACKAGE_MANAGER] if
  given). If more than one lockfile exists, or the lockfile disagrees with
  the manifest's packageManager field, stop and ask — do not pick one.
- Record the runtime version and any engines/packageManager constraints.
  Upgrading the runtime itself is out of scope.
- Run [CHECK_COMMAND] and report the result. If it already fails, report
  that before changing anything, so pre-existing failures are never
  confused with upgrade regressions.
- Run [AUDIT_COMMAND] — full and production-only where supported — and
  report advisories by severity. An audit sends the dependency tree
  (package names and versions, not source code) to the registry; if the
  project uses a private registry or that disclosure is not clearly
  acceptable, ask first.
- Run the package manager's outdated command (npm outdated, pnpm
  outdated, yarn outdated or yarn upgrade-interactive, ...) and report
  the full list.

## 1. Classify

For each outdated direct dependency: current, wanted and latest version,
and the change class — patch, minor or major. Treat a minor bump on a 0.x
version as major; semver allows breaking changes there. Mark production
vs. development dependency, whether an advisory applies, and which
packages are peers of each other. Keep runtime type packages (such as
@types/node) aligned with the runtime in use, not with their latest
release. Ignore prerelease channels (beta, rc, canary, next) unless I named
them. For an advisory in a transitive dependency, identify the direct
dependency that pulls it in.

## 2. Read before you change

For every minor and major in scope, read the changelog or release notes
between the current and target versions, plus any migration guide. For API
changes, query current documentation through Context7 when available
(resolve the library first, then one concept per query; never include
private code or secrets), or the official docs otherwise. Search the
codebase for uses of anything deprecated, removed or changed. Note the
sources you used.

## 3. Plan groups — majors behind a gate

Group packages that must move together: a framework and its plugins or
types, a tool and its peer packages, a test runner and its coverage
provider. Order:
  1. security fixes
  2. patch updates
  3. minor updates
  4. each major on its own

Every major migration requires its own explicit decision from me. For
each, state what breaks (from step 2), the files affected, the estimated
size of the change, and whether a compatible patch or minor resolves the
advisory instead. Default if I don't respond: do groups 1-3 only, and list
the majors as pending with their reasons.

## 4. Execute one group at a time

The manifest and lockfile have a single owner: you, working sequentially.
No parallel installs, no subagents editing them, no hand-editing the
lockfile — use the package manager's own commands.

For each group:
  a. upgrade only the packages in the group
  b. review the manifest and lockfile diff; report any unexpected change
     (other packages moved, duplicated versions, a changed registry URL)
  c. apply only the code changes the release notes require
  d. run [CHECK_COMMAND] in full — not a subset
  e. if it fails: fix it within the documented migration, or restore the
     manifest and lockfile to their pre-group state, reinstall, confirm the
     checks are back to baseline, and record the group as blocked with
     the error
  f. only then start the next group

Never use --force, --legacy-peer-deps or overrides/resolutions, and never
ignore a peer-dependency warning, without a written reason recorded in
[DECISION_DOC] — and present each one to me as a decision, not a fix.
Never run npm audit fix --force or an equivalent: it can install majors or
downgrades silently. Never weaken checks, skip tests, add type-ignore
comments or loosen lint rules to get green; a check broken by an upgrade
is a finding.

## 5. Record

In [DECISION_DOC], add an entry per group: date, each package from → to,
the reason (security, maintenance, needed feature), sources consulted
(release notes, Context7 or official docs), code changes required, checks
run and their results, and any override with its reason and the condition
for removing it. List deferred majors with the reason and what would
justify revisiting them.

## 6. Final report

Re-run [AUDIT_COMMAND], the outdated command and [CHECK_COMMAND]. Show
before/after: advisories by severity (full and production-only), outdated
count, and packages upgraded per group. For each remaining advisory:
whether the affected package is reachable in production or only in
development, and the available fix.

Mark nothing as done that you did not verify by running the command again.
Do not commit unless I asked for commits (then one commit per group, with
the manifest and lockfile together); never push or publish.

Codebase: [STACK/FRAMEWORK]. Package manager: [PACKAGE_MANAGER].
```

## Usage example

Imagine a Next.js app on npm that has not been updated in four months.
Fill in:

- `[PACKAGE_MANAGER]` → `discover`
- `[CHECK_COMMAND]` → `npm run check`
- `[AUDIT_COMMAND]` → `npm audit` and `npm audit --omit=dev`
- `[SCOPE]` → `patch-and-minor`
- `[DECISION_DOC]` → `docs/setup.md`
- `[STACK/FRAMEWORK]` → "Next.js + TypeScript + Drizzle, Vitest"

The agent finds only `package-lock.json`, runs the check (green), the
audit (one high-severity advisory, in a transitive dependency of a
development tool; zero in the production-only audit), and `npm outdated`:
23 packages — 14 patch, 6 minor, 3 major. It reads the release notes for
the minors and queries Context7 for a renamed configuration option in one
of them.

The plan: group 1 bumps the development tool that pulls in the fixed
transitive version; group 2 takes the 14 patches; group 3 moves
`drizzle-orm` with `drizzle-kit`, and `vitest` with `@vitest/coverage-v8`.
The majors stop at the gate, each with a summary — one of them changes how
validation error messages are customized, with 37 call sites affected —
and the agent recommends a separate task for it. In group 3, one test
fails on a test helper the release notes mark as removed; the agent
switches it to the documented replacement and the check goes green. Each
group gets its own entry in `docs/setup.md`, and the final report shows
the audit at zero, 3 packages still outdated (the deferred majors), and why.

## How to verify success

- [ ] The check, audit and outdated baselines came from commands run in
      this session
- [ ] After each group, the manifest and lockfile diff shows only the
      intended packages, and the full check passed
- [ ] No `--force`, `--legacy-peer-deps`, override or forced audit fix
      appears without a recorded reason you approved
- [ ] No major version was applied without your explicit decision
- [ ] The decision document has an entry for every group, including blocked
      and deferred ones
- [ ] Lint, type, test and coverage configuration is unchanged, or each
      change is explained as a documented migration step
- [ ] The after numbers come from rerunning the audit, outdated and check
      commands

## Tips

- Small and frequent beats a yearly cliff: a monthly patch-and-minor pass
  rarely needs more than one decision.
- Plan an approved major as its own task with
  [`04-brainstorm-to-plan.md`](04-brainstorm-to-plan.md), with Context7
  open for the target version.
- A green build is not a clean audit, and a clean audit is not proof of
  safety. Report advisories with their reachability instead of a single
  count.
- Commit each group with its lockfile, using
  [`18-commit-and-pr-authoring.md`](18-commit-and-pr-authoring.md), so the
  history stays bisectable group by group.
