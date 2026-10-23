# Contributing to Cavaleiro Toolkit

Thanks for helping improve the toolkit. It is a library of **documentation, prompts, and templates** for AI coding agents, not an application, so most contributions are careful edits to Markdown, templates, and a few validation scripts.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately, as described in the [security policy](SECURITY.md).

## Ways to contribute

- **Report a problem** with a prompt, guide, template, or script — open a bug report with the file path and exact steps.
- **Improve existing content** — clearer instructions, a missing verification step, an outdated version or command.
- **Propose a new prompt or tool guide** — open a "New prompt or tool guide" issue first so the scope can be agreed before you write it.

## Ground rules

These are the repository's contracts; the full list lives in [AGENTS.md](AGENTS.md).

1. **English is canonical** for documentation, prompts, templates, examples, and assets. Only `README.pt-BR.md` and `README.es.md` are translations; keep them aligned with `README.md` in the same change.
2. **Public names are part of the contract.** When you rename a path, heading, or `<a id>` anchor, update every link, index, recipe, and example in the same change. Prefer keeping an old `<a id>` in place over breaking an external deep link.
3. **Stay portable.** Content must work with different LLM clients. Configure Claude Code and Codex separately, and never hardcode a personal model, provider, authentication method, credential, private domain, or cache.
4. **No Git blockers.** Do not add Git hooks, push blockers, or branch/worktree requirements.
5. **No application at the root.** Do not add product dependencies or a generator. Executable templates are validated in a temporary project.
6. **Evidence over claims.** Distinguish "file present", "configuration complete", and "integration tested". Do not weaken an existing check to get a green result.

## Structure of new content

- **Prompts** (`docs/prompts/NN-name.md`) follow the teaching template: intro, *Shortcut: just the link*, *When to use*, *Why it works*, *How to adapt the placeholders*, the prompt in a fenced `text` block, *Usage example*, *How to verify success*, and *Tips*. Add the prompt to [`docs/prompts/README.md`](docs/prompts/README.md) and to the prompt table in all three READMEs.
- **Tool guides** (`docs/tools/NN-name.md`) start with an **At a glance** block (Type, Scope, Status, Install, Verify, Pairs with), followed by what it is, installation, use, verification, and maintenance. Add the guide to [`docs/tools/README.md`](docs/tools/README.md).
- **Shortcut URLs** use `https://raw.githubusercontent.com/cavaleiro-ai/cavaleiro-toolkit/main/<path>`. The validator checks that each one resolves to a file in your checkout.

## Validate before opening a pull request

Requires Node.js 24 or newer and Git.

```bash
node --test scripts/validate-docs.test.mjs   # validator regression tests
node --test scripts/validate-harness.test.mjs # harness evaluator tests
node scripts/validate-docs.mjs               # links, anchors, manifest, JSON
git diff --check                             # whitespace errors
```

If you changed templates, ESLint rules, or the bootstrap recipe, also run the disposable-project check (needs npm and network access; it creates and removes a temporary project):

```bash
node scripts/validate-next.mjs
```

ESLint rule changes also need the self-check, in an environment where ESLint is installed:

```bash
node templates/eslint/verify.mjs templates/eslint/eslint-rules/index.cjs
```

Working on a fork under a different name? Set `REPOSITORY_SLUG=owner/repo` so the validator checks your shortcut URLs. See [toolkit validation](docs/05-toolkit-validation.md) for what each check proves and its limits.

## Pull requests

- Keep each pull request focused on one problem.
- Fill in the [pull request template](.github/PULL_REQUEST_TEMPLATE.md), ticking only the checks you actually ran and pasting relevant output.
- Describe what you could not test, such as account-dependent integrations.
- Add a line under **Unreleased** in the [changelog](CHANGELOG.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) of this repository.
