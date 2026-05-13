/**
 * Test setup verification
 * Confirms Jest + jsdom + fast-check are properly configured.
 */
const fc = require('fast-check');

describe('Test Framework Setup', () => {
  test('jsdom environment is available', () => {
    expect(typeof document).toBe('object');
    expect(typeof window).toBe('object');
  });

  test('DOM manipulation works in jsdom', () => {
    const div = document.createElement('div');
    div.id = 'test-element';
    div.textContent = 'Hello';
    document.body.appendChild(div);

    const found = document.getElementById('test-element');
    expect(found).not.toBeNull();
    expect(found.textContent).toBe('Hello');

    document.body.removeChild(div);
  });

  test('fast-check is available and functional', () => {
    fc.assert(
      fc.property(fc.integer(), (n) => {
        return typeof n === 'number';
      }),
      { numRuns: 10 }
    );
  });
});
