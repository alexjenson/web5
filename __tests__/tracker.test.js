/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

beforeAll(() => {
  const code = fs.readFileSync(path.join(__dirname, '../public/js/tracker.js'), 'utf8');
  // eslint-disable-next-line no-eval
  (0, eval)(code);
});

beforeEach(() => {
  localStorage.clear();
});

describe('Tracker.getAll', () => {
  test('returns empty array when storage is empty', () => {
    expect(window.Tracker.getAll()).toEqual([]);
  });

  test('returns empty array when localStorage contains invalid JSON', () => {
    localStorage.setItem('cv_applications', 'not-valid-json{');
    expect(window.Tracker.getAll()).toEqual([]);
  });
});

describe('Tracker.add', () => {
  test('returns new entry with a generated id', () => {
    const entry = window.Tracker.add({ company: 'Acme', role: 'Designer' });
    expect(entry.id).toBeDefined();
    expect(typeof entry.id).toBe('string');
  });

  test('persists entry to localStorage', () => {
    window.Tracker.add({ company: 'Acme' });
    const stored = JSON.parse(localStorage.getItem('cv_applications'));
    expect(stored).toHaveLength(1);
    expect(stored[0].company).toBe('Acme');
  });

  test('sets default status to Applied', () => {
    const entry = window.Tracker.add({ company: 'X' });
    expect(entry.status).toBe('Applied');
  });

  test('preserves provided status', () => {
    const entry = window.Tracker.add({ company: 'X', status: 'Interview' });
    expect(entry.status).toBe('Interview');
  });

  test('defaults missing string fields to empty string', () => {
    const entry = window.Tracker.add({});
    expect(entry.company).toBe('');
    expect(entry.role).toBe('');
    expect(entry.url).toBe('');
    expect(entry.notes).toBe('');
  });

  test('prepends so newest entry is first', () => {
    window.Tracker.add({ company: 'First' });
    window.Tracker.add({ company: 'Second' });
    const all = window.Tracker.getAll();
    expect(all[0].company).toBe('Second');
    expect(all[1].company).toBe('First');
  });

  test('generates unique ids for rapid successive adds', () => {
    const a = window.Tracker.add({ company: 'A' });
    const b = window.Tracker.add({ company: 'B' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('Tracker.update', () => {
  test('updates the matching entry', () => {
    const entry = window.Tracker.add({ company: 'Old', status: 'Applied' });
    window.Tracker.update(entry.id, { status: 'Interview' });
    const updated = window.Tracker.getAll().find(e => e.id === entry.id);
    expect(updated.status).toBe('Interview');
  });

  test('preserves unchanged fields', () => {
    const entry = window.Tracker.add({ company: 'Acme', role: 'Designer', status: 'Applied' });
    window.Tracker.update(entry.id, { status: 'Offer' });
    const updated = window.Tracker.getAll().find(e => e.id === entry.id);
    expect(updated.company).toBe('Acme');
    expect(updated.role).toBe('Designer');
  });

  test('does not affect other entries', () => {
    const a = window.Tracker.add({ company: 'A' });
    const b = window.Tracker.add({ company: 'B' });
    window.Tracker.update(a.id, { company: 'A-Updated' });
    const bAfter = window.Tracker.getAll().find(e => e.id === b.id);
    expect(bAfter.company).toBe('B');
  });
});

describe('Tracker.remove', () => {
  test('removes the entry with the given id', () => {
    const entry = window.Tracker.add({ company: 'ToRemove' });
    window.Tracker.remove(entry.id);
    expect(window.Tracker.getAll().find(e => e.id === entry.id)).toBeUndefined();
  });

  test('does not remove other entries', () => {
    const keep = window.Tracker.add({ company: 'Keep' });
    const gone = window.Tracker.add({ company: 'Gone' });
    window.Tracker.remove(gone.id);
    expect(window.Tracker.getAll().find(e => e.id === keep.id)).toBeDefined();
  });

  test('no-ops silently for a non-existent id', () => {
    window.Tracker.add({ company: 'A' });
    expect(() => window.Tracker.remove('nonexistent-id')).not.toThrow();
    expect(window.Tracker.count()).toBe(1);
  });
});

describe('Tracker.count', () => {
  test('returns 0 when storage is empty', () => {
    expect(window.Tracker.count()).toBe(0);
  });

  test('increments after each add', () => {
    window.Tracker.add({ company: 'A' });
    window.Tracker.add({ company: 'B' });
    window.Tracker.add({ company: 'C' });
    expect(window.Tracker.count()).toBe(3);
  });

  test('decrements after remove', () => {
    const entry = window.Tracker.add({ company: 'A' });
    window.Tracker.add({ company: 'B' });
    window.Tracker.remove(entry.id);
    expect(window.Tracker.count()).toBe(1);
  });
});
