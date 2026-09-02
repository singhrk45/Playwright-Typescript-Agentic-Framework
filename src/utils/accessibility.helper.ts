import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/**
 * WHY @axe-core/playwright specifically (not the community "axe-playwright"
 * package): this one is maintained directly by Deque — the company that
 * builds axe-core itself — and is versioned in lockstep with the axe-core
 * engine version, so there's no drift between "what the package claims to
 * check" and "what axe-core actually checks."
 *
 * WHY THIS MATTERS FOR THE BUSINESS CASE: accessibility defects found in
 * production are a compliance/legal exposure, not just a UX nice-to-have.
 * Catching WCAG violations in CI, on every PR, is materially cheaper than
 * finding them after a compliance audit or a user complaint.
 */
export interface AccessibilityScanOptions {
  /** WCAG conformance tags to check against. Defaults to the two most commonly mandated. */
  tags?: string[];
  /** CSS selectors to exclude (e.g. a known third-party widget you don't control). */
  exclude?: string[];
}

export async function scanForAccessibilityViolations(page: Page, options: AccessibilityScanOptions = {}) {
  const tags = options.tags ?? ['wcag2a', 'wcag2aa'];

  let builder = new AxeBuilder({ page }).withTags(tags);

  for (const selector of options.exclude ?? []) {
    builder = builder.exclude(selector);
  }

  const results = await builder.analyze();
  return results.violations;
}

/**
 * Formats violations into a readable summary for assertion failure messages
 * and for attaching to the Allure/HTML report.
 */
export function formatViolations(
  violations: Array<{ id: string; impact?: string | null; description: string; nodes: unknown[] }>,
): string {
  if (violations.length === 0) return 'No accessibility violations found.';

  return violations
    .map(
      (v) => `[${v.impact ?? 'unknown'}] ${v.id}: ${v.description} (${v.nodes.length} element(s) affected)`,
    )
    .join('\n');
}
