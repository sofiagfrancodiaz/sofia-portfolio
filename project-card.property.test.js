// Feature: sofia-portfolio, Property 3: Project card structure completeness
import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 3: Project card structure completeness
 *
 * For any project card in the Projects_Section, it should contain
 * a .project-image-placeholder element, at least one .tag element,
 * an h3 title, a .project-company element, a .project-desc element,
 * and a .project-outcome element.
 *
 * Validates: Requirements 6.2
 */
describe('Property 3: Project card structure completeness', () => {
  let projectCards;

  beforeAll(() => {
    const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;
    projectCards = Array.from(document.querySelectorAll('.project-card'));
  });

  it('every randomly selected project card contains .project-image-placeholder, at least one .tag, h3, .project-company, .project-desc, and .project-outcome', () => {
    expect(projectCards.length).toBeGreaterThan(0);

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: projectCards.length - 1 }),
        (index) => {
          const card = projectCards[index];

          // Must contain a .project-image-placeholder
          const imagePlaceholder = card.querySelector('.project-image-placeholder');
          expect(imagePlaceholder).not.toBeNull();

          // Must contain at least one .tag
          const tags = card.querySelectorAll('.tag');
          expect(tags.length).toBeGreaterThanOrEqual(1);

          // Must contain an h3 title
          const h3 = card.querySelector('h3');
          expect(h3).not.toBeNull();
          expect(h3.textContent.trim().length).toBeGreaterThan(0);

          // Must contain a .project-company element
          const company = card.querySelector('.project-company');
          expect(company).not.toBeNull();
          expect(company.textContent.trim().length).toBeGreaterThan(0);

          // Must contain a .project-desc element
          const desc = card.querySelector('.project-desc');
          expect(desc).not.toBeNull();
          expect(desc.textContent.trim().length).toBeGreaterThan(0);

          // Must contain a .project-outcome element
          const outcome = card.querySelector('.project-outcome');
          expect(outcome).not.toBeNull();
          expect(outcome.textContent.trim().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
