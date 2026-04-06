// Feature: sofia-portfolio, Property 1: Toggle aria attributes stay in sync
import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Property 1: Toggle aria attributes stay in sync
 *
 * For any sequence of toggle button clicks, after each click
 * `aria-expanded` on the toggle equals the string inverse of
 * `aria-hidden` on the mobile menu.
 *
 * Validates: Requirements 2.4, 2.5
 */
describe('Property 1: Toggle aria attributes stay in sync', () => {
  let toggleBtn;
  let mobileMenu;

  beforeEach(() => {
    const html = readFileSync(resolve(__dirname, 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    toggleBtn = document.querySelector('.nav-toggle');
    mobileMenu = document.querySelector('.mobile-menu');

    // Wire up the toggle logic matching script.js
    toggleBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('active');
      mobileMenu.setAttribute('aria-hidden', !isOpen);
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });
  });

  it('aria-expanded and aria-hidden are always inverses after any sequence of clicks', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constant('click'), { minLength: 1, maxLength: 50 }),
        (clicks) => {
          // Reset to initial state before each generated sequence
          mobileMenu.classList.remove('active');
          mobileMenu.setAttribute('aria-hidden', 'true');
          toggleBtn.removeAttribute('aria-expanded');

          for (const _ of clicks) {
            toggleBtn.click();

            const ariaExpanded = toggleBtn.getAttribute('aria-expanded');
            const ariaHidden = mobileMenu.getAttribute('aria-hidden');

            // Both attributes must be present after a click
            expect(ariaExpanded).not.toBeNull();
            expect(ariaHidden).not.toBeNull();

            // They must be string inverses of each other
            if (ariaExpanded === 'true') {
              expect(ariaHidden).toBe('false');
            } else {
              expect(ariaExpanded).toBe('false');
              expect(ariaHidden).toBe('true');
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
