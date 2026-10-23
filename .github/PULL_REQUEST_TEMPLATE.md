## Summary

<!-- What changes, in one or two sentences. -->

## Why

<!-- The problem this solves. Link the issue: "Closes #123". -->

## What changed

<!-- Files and contracts touched. Call out renamed paths, anchors, or prompt sections, since public names are part of the contract. -->

-

## How it was verified

<!-- Paste the relevant output. Tick only what you actually ran. -->

- [ ] `node --test scripts/validate-docs.test.mjs`
- [ ] `node --test scripts/validate-harness.test.mjs`
- [ ] `node scripts/validate-docs.mjs`
- [ ] `node scripts/validate-next.mjs` (needed when templates, ESLint rules, or the bootstrap recipe change; requires Node.js 24+, npm, and network)
- [ ] `git diff --check`
- [ ] Prompt or guide exercised with a real agent (describe client and result below)

## Risks and follow-ups

<!-- What could break, what was not tested, what remains pending. -->

## Checklist

- [ ] Public paths, links, anchors, indexes, and examples updated together ([CONTRIBUTING](../CONTRIBUTING.md)).
- [ ] `README.pt-BR.md` and `README.es.md` kept aligned with `README.md` when the README changed.
- [ ] No secrets, private domains, personal settings, or caches added.
- [ ] No Git hooks, push blockers, or branch/worktree requirements added.
