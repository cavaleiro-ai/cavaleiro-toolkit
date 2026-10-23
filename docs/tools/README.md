# Tools

Choose a tool for the current need. For a new foundation, follow the [bootstrap](../04-project-bootstrap.md); to configure or update an existing project, use the [complete setup](../prompts/12-existing-project-setup.md); to prepare the machine, use [global setup](../03-environment-setup.md).

Each guide opens with an **At a glance** block: type, scope, status, install, verify, and related guides.

## Process and communication

| Document | Type | Purpose |
|---|---|---|
| [01 — Superpowers](01-superpowers.md) | Plugin | Design, planning, execution, and review |
| [02 — Subagents](02-subagent-orchestration.md) | Working pattern | Delegation and independent waves |
| [04 — Ponytail](04-ponytail.md) | Plugin | Smallest complete solution |
| [05 — Caveman](05-caveman.md) | Plugin | Concise communication |

## Context, memory, and tokens

| Document | Type | Purpose |
|---|---|---|
| [03 — RTK](03-rtk-token-proxy.md) | CLI with hook | Commands with concise output |
| [07 — Graphify](07-graphify.md) | CLI with skill | Project graph |
| [08 — Obsidian](08-obsidian-memory.md) | Working pattern + MCP server | Optional external memory |
| [09 — Claude memory](09-claude-memory-system.md) | Working pattern | Persistent context |
| [12 — Context7](12-context7.md) | MCP server | Current documentation |

## Quality, hooks, and security

| Document | Type | Purpose |
|---|---|---|
| [06 — ESLint/Biome](06-eslint-biome-quality-gates.md) | CLI | Lint and rule evolution |
| [10 — Hooks](10-hooks-best-practices.md) | Working pattern | Optional client reference |
| [20 — Security review](20-security-review.md) | Working pattern + skill | Repository or diff review, trust boundaries, and private evidence-based reports |

## Browser and diagnosis

| Document | Type | Purpose |
|---|---|---|
| [11 — agent-browser](11-agent-browser.md) | CLI | Browser automation |
| [14 — Chrome DevTools MCP](14-chrome-devtools-mcp.md) | MCP server | Console, network, and performance |
| [22 — Sentry MCP](22-sentry-mcp.md) | MCP server | Investigate errors and performance in a chosen service |

## Frameworks and data

| Document | Type | Purpose |
|---|---|---|
| [16 — Vercel skills](16-vercel-skills.md) | Skills | Catalog, local installation, and workflow |
| [17 — Next.js runtime and performance](17-nextjs-runtime-and-performance.md) | Skills | Development feedback and bundle analysis |
| [18 — PostgreSQL](18-postgresql-skills.md) | Skill | SQL, indexes, migrations, pooling, and security |
| [21 — shadcn/ui](21-shadcn-ui.md) | Skill | Work with an adopted component system |

## Clients, skills, and CI

| Document | Type | Purpose |
|---|---|---|
| [13 — Anthropic Skills](13-anthropics-skills.md) | Skills | Artifacts and skill creation |
| [15 — Codex](15-codex-workflow.md) | Client guide | Instructions, plugins, MCPs, and discovery |
| [19 — GitHub CI repair](19-github-ci-repair.md) | Skill | Diagnose failing GitHub Actions checks |

## Select by scope

| Capability | Machine preparation | Individual project selection |
|---|---|---|
| `next-dev-loop` | Compatible agent-browser and browser runtime | Compatible Next.js/Turbopack development server |
| `next-bundle-optimizer` | Existing agent and package runner | Next.js analyzer support; audit or requested optimization |
| `supabase-postgres-best-practices` | Existing agent; database tools only when needed | PostgreSQL with any provider/ORM |
| `gh-fix-ci` | GitHub CLI and authorized account | GitHub Actions PR checks; compatible Codex workflow |
| `differential-review` | Compatible agent and Git/history access | Security-sensitive changes and explicit review range |
| `shadcn` | Existing package runner | Adopted or explicitly selected shadcn/ui |
| Sentry MCP | OAuth-capable client and authorized account | Chosen Sentry organization/project |

Evaluate every row during setup. Install applicable instructions in project scope; reuse machine prerequisites. Record unavailable prerequisites and not-applicable choices with reasons. For each adopted capability, record source/revision, client, scope, installation, discovery, actual execution, update method, and pending work. An installed skill, a configured server, and a successful live workflow are different evidence.
