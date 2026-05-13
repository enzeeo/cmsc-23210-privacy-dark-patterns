/**
 * Setup verification test — confirms Jest and fast-check are working.
 */
const fc = require('fast-check');

describe('Test environment setup', () => {
  test('Jest is running with jsdom environment', () => {
    expect(typeof document).toBe('object');
    expect(typeof window).toBe('object');
  });

  test('fast-check is available', () => {
    expect(typeof fc.assert).toBe('function');
    expect(typeof fc.property).toBe('function');
  });

  test('localStorage is available in jsdom', () => {
    localStorage.setItem('test-key', 'test-value');
    expect(localStorage.getItem('test-key')).toBe('test-value');
    localStorage.removeItem('test-key');
  });
});
