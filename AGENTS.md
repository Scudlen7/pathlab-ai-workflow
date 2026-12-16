# Repository Agent Instructions

Any AI coding assistant operating in this repository MUST read and follow [prompt_contract.md](./prompt_contract.md) before modifying code, tests, or workflows.

## Mandatory Pre-Commit Verification
Run the full local quality gate before every push or PR update:

```bash
npm run check
```

(`npm run check` executes `tsc --noEmit`, `eslint .`, `vitest run`, and `vite build`.)

## Hard Rules Summary
- Keep `src/core/` 100% pure TypeScript with zero React/DOM imports.
- Keep `src/components/` free of pathfinding loop implementations; delegate to `src/core/algorithms/`.
- Follow Conventional Commits (`feat|fix|docs|test|chore|ci|refactor(scope): summary`).
- Update `prompt_contract.md` Changelog whenever a real bug or AI edge-case miss reveals an underspecified contract invariant.
