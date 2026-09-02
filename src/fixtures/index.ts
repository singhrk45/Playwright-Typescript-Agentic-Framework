// Single import point for test files:
//   import { test, expect } from '@fixtures/index';
//
// Re-exports the fully composed `test` (base fixtures + auth fixtures).
// If a spec only needs API/UI fixtures without auth, import from
// './base.fixture' directly instead.
export { test, expect } from './auth.fixture';
