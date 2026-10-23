# Changelog

All notable changes to Cavaleiro Toolkit are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/) for releases: a major version for breaking changes to public paths, prompt sections, or template contracts; a minor version for new prompts, guides, or templates; a patch version for fixes.

## [Unreleased]

## [1.0.0] - 2026-10-17

First release of Cavaleiro Toolkit, based on the original project at commit `de66fe3`.

### Added

- Prompt 15 — [test coverage](docs/prompts/15-test-coverage.md): rank untested risky paths and add behavior tests proven to fail when the behavior breaks.
- Prompt 16 — [debugging and incident triage](docs/prompts/16-debugging-and-incident-triage.md): reproduce, minimize, test one hypothesis at a time, fix the root cause, and add a regression test.
- Prompt 17 — [dependency upgrades](docs/prompts/17-dependency-upgrade.md): upgrade in verified groups with changelogs, a single lockfile owner, and recorded decisions.
- Prompt 18 — [commits and pull requests](docs/prompts/18-commit-and-pr-authoring.md): turn the actual diff into logical commits and a reviewable pull request description.
- An **At a glance** block (type, scope, status, install, verify, pairs with) at the top of every tool guide, and a grouped [tools index](docs/tools/README.md) with a type column.
- One-line shortcut blocks for prompts 01 and 03–07, *How to verify success* checklists for prompts 01 and 07, and a commit guardrail in prompt 01.
- A note on the two prompt formats in the [prompt catalog](docs/prompts/README.md).
- Safe, fail-open example hooks (`example-command-proxy.mjs.example`, `example-session-banner.mjs.example`) so `templates/settings.json.example` references scripts that exist.
- GitHub community files: issue forms (bug, improvement, new prompt or tool guide), a pull request template, [contributing guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), Dependabot for the commit-pinned actions, `.gitattributes`, and `.editorconfig`.
- CI: cancel superseded runs with `concurrency`, and check the tree for whitespace errors.
- A *Record your own validation* table in [toolkit validation](docs/05-toolkit-validation.md).
- A *What Cavaleiro Toolkit adds* section in the three READMEs.

### Changed

- Rebranded to **Cavaleiro Toolkit**: every shortcut and repository URL now points to `cavaleiro-ai/cavaleiro-toolkit`, and the hero artwork reads *Cavaleiro Toolkit*.
- The repository slug checked by `scripts/validate-docs.mjs` lives in one `REPOSITORY` constant, overridable with `REPOSITORY_SLUG`, so forks and renames stay validated.
- [Toolkit validation](docs/05-toolkit-validation.md) separates inherited upstream evidence from this repository's own runs, and drops links to upstream-specific CI runs that would not resolve here.
- `scripts/validate-next.mjs` accepts Node.js 24 or newer instead of exactly 24, and installs `@types/node` for the running major version.
- The client hook walkthrough in the [Claude playbook](docs/02-playbook-onboarding.md) copies the example hook scripts alongside `settings.json`.
- Source attribution for Superpowers and Context7 stated consistently across tool guides.

### Fixed

- `quality/no-direct-data-access` no longer flags type-only imports (`import type { db }` or `import { type db }`), which are erased at compile time and cross no runtime boundary. Value imports, including mixed `{ type Row, db }`, are still reported; `scripts/check-eslint.mjs` covers the type-only cases against the real configuration.
- The light ESLint profile (`next-base.mjs`) declares the CommonJS source type and `module`/`require` globals for `eslint-rules/**/*.cjs`, matching the advanced profile and avoiding `no-undef` noise.
- `templates/settings.json.example` referenced two hook scripts that were not shipped.
- A garbled `[MEMORY_DIR]` placeholder description in prompt 06.

### Security

- The [Codex guide](docs/tools/15-codex-workflow.md) and the machine inventory template note that full Codex access is for the one-time setup and suggest a narrower day-to-day profile (`workspace-write` with `on-request` approvals).
- `quality/no-direct-console` documents that it matches literal `console.<method>()` calls only, so it is not mistaken for a complete guarantee.
- Private vulnerability reporting through the [security policy](SECURITY.md).

[Unreleased]: https://github.com/cavaleiro-ai/cavaleiro-toolkit/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/cavaleiro-ai/cavaleiro-toolkit/releases/tag/v1.0.0
