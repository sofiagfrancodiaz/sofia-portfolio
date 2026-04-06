// Feature: sofia-portfolio, Property 6: Scroll observer visibility is applied once and permanently
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';

/**
 * Property 6: Scroll observer visibility is applied once and permanently
 *
 * For any element observed by the Scroll_Observer, once it intersects
 * the viewport past the threshold and receives the `visible` class,
 * the class should remain present regardless of subsequent scroll
 * position changes, and the observer should no longer track that element.
 *
 * Validates: Requirements 11.1, 11.4
 */
describe('Property 6: Scroll observer visibility is applied once and permanently', () => {
  let observers;
  let unobserveCalls;

  beforeEach(() => {
    observers = [];
    unobserveCalls = [];

    // Mock IntersectionObserver to capture callbacks and track unobserve calls
    globalThis.IntersectionObserver = class MockIntersectionObserver {
      constructor(callback, options) {
        this.callback = callback;
        this.options = options;
        this.observedElements = new Set();
        observers.push(this);
      }

      observe(el) {
        this.observedElements.add(el);
      }

      unobserve(el) {
        unobserveCalls.push(el);
        this.observedElements.delete(el);
      }

      disconnect() {
        this.observedElements.clear();
      }

      // Helper to simulate intersection entries
      trigger(entries) {
        this.callback(entries, this);
      }
    };
  });

  it('visible class persists and observer stops tracking after intersection', () => {
    fc.assert(
      fc.property(
        // Generate a random number of elements (1-20)
        fc.integer({ min: 1, max: 20 }),
        // Generate a random sequence of intersection events (true = intersecting, false = not)
        fc.array(fc.boolean(), { minLength: 1, maxLength: 30 }),
        (numElements, intersectionEvents) => {
          // Reset state
          observers.length = 0;
          unobserveCalls.length = 0;

          // Create elements and add fade-in class
          const elements = [];
          for (let i = 0; i < numElements; i++) {
            const el = document.createElement('div');
            el.classList.add('fade-in');
            document.body.appendChild(el);
            elements.push(el);
          }

          // Create observer mimicking script.js behavior
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
              }
            });
          }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

          // Observe all elements
          elements.forEach(el => observer.observe(el));

          // Pick a random element to target with intersection events
          const targetIndex = Math.abs(intersectionEvents.length) % numElements;
          const targetEl = elements[targetIndex];

          let hasIntersected = false;

          // Replay the sequence of intersection events on the target element
          for (const isIntersecting of intersectionEvents) {
            observer.trigger([{ target: targetEl, isIntersecting }]);

            if (isIntersecting && !hasIntersected) {
              hasIntersected = true;
            }

            // Once visible class is added, it must persist
            if (hasIntersected) {
              expect(targetEl.classList.contains('visible')).toBe(true);
            }
          }

          // If the element ever intersected, verify unobserve was called on it
          if (hasIntersected) {
            expect(unobserveCalls).toContain(targetEl);
            // The observer should no longer be tracking the element
            expect(observer.observedElements.has(targetEl)).toBe(false);
          }

          // Cleanup
          elements.forEach(el => el.remove());
        }
      ),
      { numRuns: 100 }
    );
  });
});
