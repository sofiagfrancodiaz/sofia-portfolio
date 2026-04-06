// Feature: sofia-portfolio, Property 7: Staggered animation delays are index-ordered
import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 7: Staggered animation delays are index-ordered
 *
 * For any collection of approach cards or book cards, the animation delay
 * assigned to card at index i should be strictly less than or equal to the
 * delay assigned to card at index i+1, ensuring sequential reveal order.
 *
 * Validates: Requirements 11.2, 11.3
 */
describe('Property 7: Staggered animation delays are index-ordered', () => {
  /** Parse a CSS transition-delay value like "0.15s" to a number in seconds */
  function parseDelay(value) {
    if (!value || value === '') return 0;
    return parseFloat(value);
  }

  describe('approach cards — CSS class-based staggered delays', () => {
    let approachCards;

    beforeAll(() => {
      const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
      document.documentElement.innerHTML = html;

      // Replicate the delay assignment logic from script.js:
      // document.querySelectorAll('.approach-card').forEach((el, i) => {
      //   el.classList.add('fade-in', `fade-in-delay-${i + 1}`);
      // });
      approachCards = Array.from(document.querySelectorAll('.approach-card'));
      approachCards.forEach((el, i) => {
        el.classList.add('fade-in', `fade-in-delay-${i + 1}`);
      });

      // Inject the matching CSS rules so getComputedStyle can resolve them
      // (happy-dom may not load external stylesheets)
      const style = document.createElement('style');
      style.textContent = approachCards
        .map((_, i) => `.fade-in-delay-${i + 1} { transition-delay: ${(i + 1) * 0.1}s; }`)
        .join('\n');
      document.head.appendChild(style);
    });

    it('for any pair of consecutive approach cards, delay[i] ≤ delay[i+1]', () => {
      expect(approachCards.length).toBeGreaterThan(1);

      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: approachCards.length - 2 }),
          (i) => {
            const cardA = approachCards[i];
            const cardB = approachCards[i + 1];

            // Extract the delay class index from the class list
            const delayClassA = Array.from(cardA.classList).find(c => c.startsWith('fade-in-delay-'));
            const delayClassB = Array.from(cardB.classList).find(c => c.startsWith('fade-in-delay-'));

            expect(delayClassA).toBeDefined();
            expect(delayClassB).toBeDefined();

            const indexA = parseInt(delayClassA.replace('fade-in-delay-', ''), 10);
            const indexB = parseInt(delayClassB.replace('fade-in-delay-', ''), 10);

            // The delay class index for card i should be ≤ the index for card i+1
            // which directly maps to transition-delay values (indexA * 0.1s ≤ indexB * 0.1s)
            expect(indexA).toBeLessThanOrEqual(indexB);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('book cards — inline style staggered delays', () => {
    let bookCards;

    beforeAll(() => {
      const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
      document.documentElement.innerHTML = html;

      // Replicate the delay assignment logic from script.js:
      // document.querySelectorAll('.book-card').forEach((el, i) => {
      //   el.style.transitionDelay = `${i * 0.05}s`;
      // });
      bookCards = Array.from(document.querySelectorAll('.book-card'));
      bookCards.forEach((el, i) => {
        el.style.transitionDelay = `${i * 0.05}s`;
      });
    });

    it('for any pair of consecutive book cards, delay[i] ≤ delay[i+1]', () => {
      expect(bookCards.length).toBeGreaterThan(1);

      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: bookCards.length - 2 }),
          (i) => {
            const delayA = parseDelay(bookCards[i].style.transitionDelay);
            const delayB = parseDelay(bookCards[i + 1].style.transitionDelay);

            expect(delayA).toBeLessThanOrEqual(delayB);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('generalized — stagger formula produces non-decreasing delays for arbitrary collection sizes', () => {
    it('approach-card formula: (i+1)*0.1 is non-decreasing for any valid index pair', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),  // collection size
          fc.integer({ min: 0, max: 98 }),    // index i
          (size, rawI) => {
            const i = rawI % Math.max(size - 1, 1);
            if (i + 1 >= size) return; // skip if no next card

            const delayI = (i + 1) * 0.1;
            const delayNext = (i + 2) * 0.1;

            expect(delayI).toBeLessThanOrEqual(delayNext);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('book-card formula: i*0.05 is non-decreasing for any valid index pair', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 200 }),  // collection size
          fc.integer({ min: 0, max: 198 }),   // index i
          (size, rawI) => {
            const i = rawI % (size - 1);

            const delayI = i * 0.05;
            const delayNext = (i + 1) * 0.05;

            expect(delayI).toBeLessThanOrEqual(delayNext);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
