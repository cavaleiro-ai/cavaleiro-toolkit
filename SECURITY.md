# Security policy

Cavaleiro Toolkit ships prompts that AI agents execute with access to a terminal and files, plus templates and scripts that people copy into real projects. A flaw here can propagate into many projects, so security reports are taken seriously.

## Reporting a vulnerability

**Please do not open a public issue.** Report privately through GitHub:

1. Go to the repository's **Security** tab.
2. Select **Report a vulnerability** (private vulnerability reporting), or open the form directly at <https://github.com/cavaleiro-ai/cavaleiro-toolkit/security/advisories/new>.

Include the affected file and line, the agent client if relevant, steps to reproduce, and the impact you expect. Redact secrets and private data.

## What is in scope

- **Prompts and guides** that could lead an agent to leak secrets, send private code or credentials to external services, run destructive commands, publish or push without authorization, change providers or enable billing, or weaken security checks.
- **Templates** with insecure defaults — for example, logging that does not redact secrets, environment handling that exposes server variables to the client, permissive agent sandbox settings presented without a warning, or MCP/client configuration that leaks credentials.
- **ESLint rules** whose bypass would silently disable a documented security boundary.
- **Validation scripts and the CI workflow** — for example, command injection, unsafe temporary-file handling, or excessive workflow permissions.

## What is out of scope

- Vulnerabilities in third-party tools the toolkit references (Superpowers, RTK, Context7, Graphify, agent-browser, Vercel skills, Sentry, and others). Report those to the upstream project.
- Code you wrote in a project generated or configured with the toolkit.
- Advisories in development-only dependencies of the sample Next.js foundation that are already disclosed in [toolkit validation](docs/05-toolkit-validation.md#dependency-audit), unless you show a practical exploit path.

## What to expect

This is a community-maintained project, so timelines are best effort:

- Acknowledgement of your report within **7 days**.
- An initial assessment, and a plan or a request for more information, within **14 days**.
- A fix in `main` and a published advisory crediting you (unless you prefer to stay anonymous) once the issue is resolved.

## Supported versions

Only the latest release and the `main` branch receive security fixes.
