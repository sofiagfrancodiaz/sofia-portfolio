// Feature: sofia-portfolio, Property 5: Book image alt text contains book title
import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 5: Book image alt text contains book title
 *
 * For any book card in the Bookshelf_Section, the img element's alt
 * attribute should contain the text content of the h4 title element
 * within the same card.
 *
 * Validates: Requirements 12.6
 */
describe('Property 5: Book image alt text contains book title', () => {
  let bookCards;

  beforeAll(() => {
    const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;
    bookCards = Array.from(document.querySelectorAll('.book-card'));
  });

  it('every randomly selected book card has an img alt attribute that contains the h4 title text', () => {
    expect(bookCards.length).toBeGreaterThan(0);

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: bookCards.length - 1 }),
        (index) => {
          const card = bookCards[index];

          const img = card.querySelector('img');
          expect(img).not.toBeNull();

          const h4 = card.querySelector('h4');
          expect(h4).not.toBeNull();

          const altText = img.getAttribute('alt') || '';
          const titleText = h4.textContent.trim();

          expect(titleText.length).toBeGreaterThan(0);
          expect(altText.toLowerCase()).toContain(titleText.toLowerCase());
        }
      ),
      { numRuns: 100 }
    );
  });
});
