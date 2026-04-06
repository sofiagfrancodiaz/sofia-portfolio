// Feature: sofia-portfolio, Property 4: Book card structure and link safety
import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 4: Book card structure and link safety
 *
 * For any book card in the Bookshelf_Section, it should be an anchor
 * element with target="_blank" and rel="noopener", and contain an img
 * element with loading="lazy", an h4 title element, and a .book-author element.
 *
 * Validates: Requirements 8.2, 8.3
 */
describe('Property 4: Book card structure and link safety', () => {
  let bookCards;

  beforeAll(() => {
    const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;
    bookCards = Array.from(document.querySelectorAll('.book-card'));
  });

  it('every randomly selected book card is an anchor with target="_blank" and rel="noopener", and contains an img with loading="lazy", an h4, and a .book-author', () => {
    expect(bookCards.length).toBeGreaterThan(0);

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: bookCards.length - 1 }),
        (index) => {
          const card = bookCards[index];

          // Must be an anchor element
          expect(card.tagName).toBe('A');

          // Must have target="_blank" for new tab
          expect(card.getAttribute('target')).toBe('_blank');

          // Must have rel="noopener" for link safety
          expect(card.getAttribute('rel')).toBe('noopener');

          // Must contain an img with loading="lazy"
          const img = card.querySelector('img');
          expect(img).not.toBeNull();
          expect(img.getAttribute('loading')).toBe('lazy');

          // Must contain an h4 title element
          const h4 = card.querySelector('h4');
          expect(h4).not.toBeNull();
          expect(h4.textContent.trim().length).toBeGreaterThan(0);

          // Must contain a .book-author element
          const author = card.querySelector('.book-author');
          expect(author).not.toBeNull();
          expect(author.textContent.trim().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
