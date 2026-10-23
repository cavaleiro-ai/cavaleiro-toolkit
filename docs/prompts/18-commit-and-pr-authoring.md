# Commit and pull request authoring

Turn a working tree into reviewable commits and a pull-request
description written from what actually changed — and stop before anything
leaves the machine.

## Shortcut: just the link

At the end of a task, paste this line into your agent:

```
Read https://raw.githubusercontent.com/cavaleiro-ai/cavaleiro-toolkit/main/docs/prompts/18-commit-and-pr-authoring.md
and execute the prompt in that file in this project with MODE=draft.
Detect the commit convention from git log and the check commands by reading
the project yourself. Do not push or open a pull request.
```

The rest of this document contains the same prompt in full, for those who
prefer to paste the entire text or switch to `MODE=commit`.

## When to use

Use this prompt when work is done and the working tree holds the result —
often mixed with a stray reformat, a lockfile change or a forgotten debug
line — and you want commits and a pull-request (PR) description that
describe the diff, not the agent's memory of what it meant to do. In
`draft` mode it only writes the plan, messages and PR body; in `commit`
mode it also creates local commits on the current branch.

It does not review the change for correctness — run
[`03-multi-agent-code-review.md`](03-multi-agent-code-review.md) first for
anything nontrivial. And it does not push, open the PR or decide between
merge options; those stay with you, or with the
`finishing-a-development-branch` skill in
[Superpowers](../tools/01-superpowers.md#the-rest-of-the-cast-supporting-skills)
when you ask for it.

## Why it works

An agent that writes a commit message from the session describes what it
intended; the diff describes what it did. The two drift apart: a debug log
left behind, a formatter that touched thirty unrelated files, an untracked
export full of real customer data, an `.env` file swept in by `git add .`.
The prompt starts from `git status` and `git diff`, so the message
describes reality and stray changes surface **before** they are committed.

Conventions are **detected, not imposed**. A repository that never used
Conventional Commits does not suddenly get `feat(scope):` prefixes, and one
that requires `Signed-off-by` gets it. Trailers and attribution follow what
the repository and your instructions already use, instead of whatever the
agent's defaults happen to be. Grouping by purpose — refactor apart from
behavior, formatting apart from logic, a manifest together with its
lockfile — keeps history reviewable and bisectable, and running the checks
before each commit means every commit is a known state.

The PR body forces the two sections authors skip and reviewers need most:
**how it was tested**, with commands actually run and what was not tested,
and **risks and follow-ups**. Finally, the hard stop before push, PR
creation and force-push keeps the decision to publish with you.

## How to adapt the placeholders

- **`[MODE]`** — `draft` (the default: write the commit plan, messages and
  PR body; change nothing in Git) or `commit` (also create local commits
  on the current branch).
- **`[SCOPE]`** — `all` (every change in the working tree), `staged` (only
  what is already staged), or an explicit list of paths.
- **`[BASE]`** — the branch the PR will target (e.g. `main`), or `discover`
  to use the repository's default branch.
- **`[CHECK_COMMAND]`** — the checks to run before committing (e.g.
  `npm run check`). The agent may choose scoped checks for a small change,
  but must say which and why.
- **`[CONTEXT]`** — optional: the issue or ticket reference, motivation not
  visible in the diff, concerns for reviewers. Write `none` when the diff
  speaks for itself.

## The prompt

```text
Prepare commits and a pull-request description for the current changes,
written from the actual diff. Mode: [MODE]. Scope: [SCOPE]. Base: [BASE].
Context: [CONTEXT].

Never push, open or update a pull request, force-push, rebase, merge, tag,
or create/switch branches unless I explicitly ask in this conversation.

## 0. Inspect the real state

Run and read — do not summarize from memory:
  - git status: staged, unstaged and untracked files
  - git diff and git diff --staged
  - the current branch, and the commits already on it relative to [BASE]
  - git log for the last 20-30 commits, with full messages

If something is already staged, treat that as my intent: do not unstage or
restage it without saying so. If the tree holds changes that look unrelated
to [CONTEXT] or to each other, list them and ask whether they belong — do
not silently include or discard them.

## 1. Detect the conventions — don't impose them

From the history and the repository files, determine:
  - message format: Conventional Commits ONLY if the history (or a
    commitlint/commitizen config) already uses it; otherwise match the
    existing style — tense, capitalization, subject length, prefixes
  - the issue or ticket reference format, if any
  - trailers and attribution actually in use (Signed-off-by,
    Co-authored-by, others). Use the ones the repository and my
    instructions already use; do not invent new trailers or attribution
    lines. If commits require sign-off, use git's own option for it
  - a commit template (git config commit.template), contribution
    guidelines, and a pull-request template (e.g. under .github/)

With no history to learn from, use a short imperative subject (about 72
characters at most) and a body that explains why, and say that was your
choice.

## 2. Safety screen before staging anything

Never stage:
  - secrets: .env and .env.* files with values (an example file with
    placeholders only is fine), keys, certificates, tokens, credentials,
    connection strings
  - build and generated output the project does not track: dist/, build/,
    .next/, coverage/, node_modules/, caches
  - local editor and OS files, logs, dumps, exports of real data, and
    large binaries not meant for the repository

Scan the diff for likely secrets (token patterns, private keys, URLs with
passwords). If you find one, report the file, line and kind of secret —
never print the value — and do not stage it. If a secret is already in an
earlier commit, stop and tell me: deleting it in a new commit does not
remove it from history, and the credential needs rotation. If an ignore
rule is missing, propose the .gitignore change; do not make it silently.
Debug logging, commented-out code and temporary files left by the work are
reported, not committed.

## 3. Group into logical commits

One purpose per commit. Keep apart: refactors from behavior changes,
formatting from logic, unrelated fixes from each other, dependency updates
from feature code unless the code requires them. Keep together: a change
and its tests, a generated file and its source, a manifest and its
lockfile.

Stage by path. If one file mixes two purposes and cannot be split without
interactive staging, keep it in one commit and note it — do not rewrite
the file to make it splittable.

Show the plan: for each commit, the message and the exact file list.

## 4. Check before committing

Run [CHECK_COMMAND] (or scoped checks for the changed files, saying which
and why) and report the results. If a check fails, stop and report. Do not
commit known-failing work unless I explicitly say so — and then state it in
the commit body and in the PR's testing section.

Never use --no-verify or otherwise skip existing hooks; if a hook fails,
fix the cause or report it. Do not add hooks.

## 5. Commit — only in commit mode

In draft mode, skip this step: change nothing in Git.

In commit mode, create the commits on the current branch in plan order,
staging only the planned paths. After each, show git log -1 --stat and
confirm the file list matches the plan. Never amend, squash or rewrite
commits that existed before this task. If the current branch is the
default branch and the repository's documented workflow expects feature
branches, tell me instead of switching.

## 6. Pull-request description

Write the body from the full diff against [BASE] — every commit going into
the PR, not only those from this task. If the repository has a PR template,
fill it and map these sections into it:

  Summary — one or two sentences: what this changes.
  Why — the problem or motivation, with the issue reference if any.
  What changed — grouped by area, with the decisions a reviewer should
    know. Call out configuration, schema, dependency and public API
    changes explicitly.
  How it was tested — the commands actually run and their results, manual
    steps actually performed, and what was NOT tested. Never claim a check
    you did not run.
  Risks and follow-ups — migrations, environment variables, breaking
    changes, rollout or rollback notes, known limitations, follow-up work.

Suggest a title in the repository's convention. Return the description in
this conversation; do not commit it as a file.

## 7. Report and stop

List the commits created (hash, subject, files) or planned, the checks run
with their results, anything left unstaged and why, anything that needs my
decision, and the PR title and body. Then stop.
```

## Usage example

Imagine you just finished adding CSV export to a reports page. The working
tree holds the feature (three files and a test), a new parsing dependency
in `package.json` and `package-lock.json`, two unrelated files your editor
reformatted, a `console.log` left in the export handler, and an untracked
`export-sample.csv` from manual testing. Fill in:

- `[MODE]` → `commit`
- `[SCOPE]` → `all`
- `[BASE]` → `main`
- `[CHECK_COMMAND]` → `npm run check`
- `[CONTEXT]` → "closes #142; finance asked for spreadsheet export"

The agent reads the history and finds Conventional Commits with
`Refs #NNN` in the body and no trailers. The safety screen flags
`export-sample.csv` (it contains real customer emails) and the
`console.log`; neither is staged, and both are reported. It asks about the
two reformatted files; you say keep them, in a separate commit. The plan:
`feat(reports): export filtered report as CSV` with the feature files, the
test, the manifest and the lockfile; then `style: format date helpers`
with the two reformatted files. The check passes, the two commits are
created, and `git log -1 --stat` confirms each file list.

The PR body says what was tested (`npm run check`, a manual export of a
2,000-row report), what was not (download behavior in Safari), and one
risk: large reports are built in browser memory, with a follow-up to stream
them from the server if they grow. Nothing is pushed.

## How to verify success

- [ ] Every committed file appears in the plan, and `git status` afterward
      shows only what was deliberately left out, with reasons
- [ ] `git show --stat` for each new commit lists no `.env` file, secret,
      real-data export or build output
- [ ] The messages match the style in `git log`, with no new trailer or
      attribution format
- [ ] The checks ran before committing, and their real results appear in
      the PR's testing section
- [ ] Nothing left the machine: no push, no PR, no force-push, and branches
      are unchanged
- [ ] The PR body has all five sections and claims only checks that were
      actually run

## Tips

- Use `draft` mode first in an unfamiliar repository. Reading the plan
  takes a minute and catches the file that should not be there.
- When the agent asks whether an unrelated change belongs, the right answer
  is often "separate commit" — mixed commits are where reverts go wrong.
- A secret already in history needs rotation first; rewriting history is a
  separate, coordinated decision, never a side effect of this prompt.
- Pair with [`17-dependency-upgrade.md`](17-dependency-upgrade.md) for one
  commit per upgrade group, and with
  [`16-debugging-and-incident-triage.md`](16-debugging-and-incident-triage.md),
  whose incident note fits straight into the PR description.
