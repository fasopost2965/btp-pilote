import '@testing-library/jest-dom';

// Mock IndexedDB (Dexie ne tourne pas en jsdom sans ça)
import 'fake-indexeddb/auto';

// Mock navigator.onLine
Object.defineProperty(navigator, 'onLine', { writable: true, value: true });

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: { randomUUID: () => 'test-uuid-' + Math.random().toString(36).slice(2) },
});
