# Validate the toolkit

The toolkit keeps no application or Next.js dependencies at the root. Validate documents and templates in a separate environment:

```bash
node --test scripts/validate-docs.test.mjs
node --test scripts/validate-harness.test.mjs
node scripts/validate-docs.mjs
node scripts/validate-next.mjs
```

Use Node.js 24 or newer, npm, Git, and network access. The [document check](../scripts/validate-docs.mjs) verifies local links, image `srcset` candidates, anchors, manifest destinations, JSON, and this repository’s GitHub/raw URLs, including shortcuts inside prompts. The repository slug it checks lives in one constant (`REPOSITORY`, overridable with the `REPOSITORY_SLUG` environment variable), so a fork or rename stays validated. The [validator regression tests](../scripts/validate-docs.test.mjs) exercise missing images, broken fragments, raw shortcuts, and generated-document anchors in temporary Git repositories. The [application check](../scripts/validate-next.mjs) creates and removes a temporary project; dependencies and test resources stay there. ESLint checks run in a child process, releasing native addons before cleanup on Windows; the final result passes only after the temporary directory is removed. Neither check calls models, installs Git hooks, or changes global configuration.

The [workflow](../.github/workflows/validate.yml) runs these checks on Ubuntu and Windows, with official actions pinned by commit and read-only permissions. The Windows validator enables Git's long-path support only in child processes, preserving inherited configuration, so Next.js skill clones can check out their deeply nested fixtures. Public names are part of the contract: update callers, indexes, and templates in the same change.

## What validation proves

| Check | Evidence |
|---|---|
| Documentation | Nine manifest sources/destinations and destination-relative links; the LLM must still fill in specific content |
| Skills | Explicit fixture selections from the Vercel, Next.js, Supabase, OpenAI, Trail of Bits, and shadcn sources; frontmatter names, lockfile, and Claude/Codex content; relative links or copies on Windows |
| ESLint | Full, lightweight, and advanced profiles load; negative cases for size including `index/types/constants`, Next.js, TypeScript, console, data, and Drizzle; positive cases for pure barrels/types and test suffixes |
| Server | Eight Vitest tests for environment, log redaction, and pool lifecycle; compilation rejects server environment imports in a Client Component |
| SQL | Drizzle Kit generates without a URL; SQL for one test table migrates/reapplies in PGlite, with parameterized CRUD and rollback |
| Application | Lint, types, self-checks, tests, and build; production server responds HTTP 200 with expected content |
| Dependencies | Required production audit; full audit shows development counts and advisories |
| Cleanup | Test schema restored, embedded database closed, own server stopped, and temporary directory removed |
| Harness evaluator | Broken authorization rejected, complete fix accepted, and lost customization rejected; these deterministic tests do not run a model |

PGlite runs embedded PostgreSQL; it does not prove TCP connectivity, SSL, or provider configuration. The `pg.Pool` lifecycle uses mocks, while SQL actually runs in the engine. The test app does not receive fictitious business tables as part of the template.

Skill presence does not prove host execution. Publishing, credentialed services, E2E coverage, and complete tasks performed by every LLM are also outside these checks' guarantees.

The fixture deliberately installs optional instruction packages to verify distribution; it does not initialize shadcn, adopt Supabase hosting, connect Sentry, or make every capability a product default. Matching Claude/Codex files verifies packaging, not support for every host-specific instruction. In particular, `gh-fix-ci` targets the Codex workflow. Next.js runtime MCP preflight, bundle optimization, authenticated CI queries, security findings, component behavior, and Sentry OAuth need their own actual task checks.

## Validation heritage

Cavaleiro Toolkit is based on an original project. The shared foundation it inherits — the disposable Next.js project, local skills, the ESLint profiles, the server core, the SQL/rollback checks, and the harness evaluator — was validated in the original project on macOS, Linux, and Windows, with automated Ubuntu/Windows runs. That history is evidence from the original project, not an independent validation of this repository. Before relying on any claim here, re-run the checks in your own environment and record what you observe below.

Observed upstream component versions at the time of the inherited validation (evidence, not permanent pins): Next.js 16.4.x, React 19.3.0, Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, pg 8.23.1, Zod 4.6.7, Pino 10.4.0, Vitest 5.x. In any setup, confirm the current stable versions through official documentation/Context7, the CLI, and peer requirements; validate the combination and record the sources and date. The project lockfile holds the actual installed versions.

## Record your own validation

After you push this repository to your account, the included [workflow](../.github/workflows/validate.yml) runs the documentation, harness, and disposable-project checks on Ubuntu and Windows. Add a row for each run you want on record. Keep installed files, passing self-checks, and tested integrations as distinct kinds of evidence.

| Date | OS / Node | Checks run | Result | Notes |
|---|---|---|---|---|
| 2026-10-17 | Windows 10 (local, not CI) / Node.js 24.15.0 | validate-docs tests (9), validate-harness tests (2), validate-docs (742 links/anchors), whole-tree `git diff --check`, validate-next | Pass | Next.js 16.4.2, Vitest 5.0.5; three rule self-checks, type-only import cases, SQL/rollback in PGlite, server-only boundary, build, HTTP, 15 selected skills; temporary directory removed. Full audit: 9 development entries (5 high, 4 moderate), production audit clear. No account-dependent integration exercised. |
| _pending_ | Ubuntu + Windows (GitHub Actions) | Workflow on first push | _pending_ | |

External PostgreSQL, production deployment, credentialed integrations, and host-specific skill discovery remain outside the automated checks and need their own task-level verification.

## Dependency audit

Re-run `npm audit` in your generated project; advisories change over time. At the time of the inherited validation, the sample foundation returned **zero production vulnerabilities** and a small number of development-only advisories originating from the Next.js lint dependency chain ([Braces / GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm)) and stable Drizzle Kit's legacy `@esbuild-kit` chain ([Esbuild / GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99)). Bootstrap uses generation/migration without starting esbuild's `serve` server.

Do not force downgrades or overrides without verified compatibility, and do not hide warnings. Reassess upstream updates and record the decision in your application. Passing builds/lint does not mean a clean full audit.

## Maintenance before delivery

Also check TOML, executable syntax, `git diff --check`, included file scope, and the absence of private data, caches, or validation outputs. Rule changes need the self-check and a real case in the temporary app. Additional tests are appropriate when a change or finding needs new evidence.
