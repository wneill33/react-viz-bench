# Code Style Guide

## Principles

- Idiomatic TypeScript
- Modular — clear separation of framework vs adapters
- Minimal dependencies
- Deterministic logic — no randomness without seeded PRNG
- No magic numbers — use named constants
- Strong typing — no `any`, no type assertions unless absolutely necessary

## TypeScript

- Target: ES2020. Use modern syntax (optional chaining, nullish coalescing, etc.).
- Enable strict mode. No implicit `any`, no unused locals/parameters.
- Prefer `interface` over `type` for object shapes that may be extended.
- Use explicit return types on exported functions.
- Use `const` by default; `let` only when reassignment is needed; never `var`.

## React

- Use functional components exclusively. No class components.
- Use JSX with the automatic runtime (`react-jsx`).
- Inline styles are acceptable for the benchmark UI — no CSS-in-JS library is used.
- Keep components focused: one component per file where practical.

## Naming Conventions

- Files: `camelCase.ts` for utilities, `PascalCase.tsx` for React components.
- Interfaces/Types: `PascalCase` (e.g., `VizAdapter`, `BenchmarkResult`).
- Functions/variables: `camelCase`.
- Constants: `UPPER_SNAKE_CASE` for true constants (e.g., `SEED`, `SCENARIOS`).

## Formatting

- Use 2-space indentation.
- Prefer single quotes for strings.
- Use trailing commas in multi-line structures.
- Keep lines under 100 characters where reasonable.

## Imports

- Group imports: external packages first, then internal modules.
- Use relative paths for intra-project imports.
- Avoid barrel files (`index.ts` re-exports) unless the module is a public API boundary (like adapters).

## Code Organization

- Framework code (`src/framework/`) must be library-agnostic — no imports from adapters.
- Adapter code (`src/adapters/`) may import from framework but not from other adapters.
- UI code (`src/ui/`) orchestrates framework and adapters.
