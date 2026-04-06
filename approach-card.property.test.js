// Feature: sofia-portfolio, Property 2: Approach card structure completeness
import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 2: Approach card structure completeness
 *
 * For any approach card in the Approach_Section, it should contain
 * an h3 title element, a description p element, and a .approach-proof
 * block containing a .proof-label span and a supporting p element.
 *
 * Validates: Requirements 5.2
 */
describe('Property 2: Approach card structure completeness', () => {
  let approachCards;

  beforeAll(() => {
    const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;
    approachCards = Array.from(document.querySelectorAll('.approach-card'));
  });

  it('every randomly selected approach card contains h3, description p, and .approach-proof with .proof-label span and supporting p', () => {
    expect(approachCards.length).toBeGreaterThan(0);

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: approachCards.length - 1 }),
        (index) => {
          const card = approachCards[index];

          // Must contain an h3 title
          const h3 = card.querySelector('h3');
          expect(h3).not.toBeNull();
          expect(h3.textContent.trim().length).toBeGreaterThan(0);

          // Must contain a description p (direct child p, not inside .approach-proof)
          const directParagraphs = Array.from(card.querySelectorAll(':scope > p'));
          expect(directParagraphs.length).toBeGreaterThanOrEqual(1);

          // Must contain a .approach-proof block
          const proofBlock = card.querySelector('.approach-proof');
          expect(proofBlock).not.toBeNull();

          // .approach-proof must contain a .proof-label span
          const proofLabel = proofBlock.querySelector('span.proof-label');
          expect(proofLabel).not.toBeNull();
          expect(proofLabel.textContent.trim().length).toBeGreaterThan(0);

          // .approach-proof must contain a supporting p element
          const proofParagraph = proofBlock.querySelector('p');
          expect(proofParagraph).not.toBeNull();
          expect(proofParagraph.textContent.trim().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
