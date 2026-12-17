// kit: ugt-nextjs-platform unreleased · ugt-nextjs-test-lint-setup/vitest.setup.ts
// kit-hash: cea44a0b7353
// `/vitest` adds the matcher types to vitest's own `Assertion` — the bare import only
// reaches them through jest's global namespace, which vitest 5 no longer reads.
import '@testing-library/jest-dom/vitest';
