import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Limpieza automática del DOM después de cada prueba
afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
});

// Mock global de window.matchMedia (utilizado por Bootstrap para componentes responsivos)
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock global de scrollTo
window.scrollTo = vi.fn();

// Mock global de window.location para evitar advertencias de navegación en JSDOM
delete window.location;
window.location = {
    pathname: '/',
    href: 'http://localhost/',
    assign: vi.fn(),
    replace: vi.fn(),
};
