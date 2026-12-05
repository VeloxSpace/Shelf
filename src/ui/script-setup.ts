export const ADMIN_SCRIPT_SETUP = `    // Register PWA Service Worker (registration only; does not intercept short links or API requests)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
    }

    const presets = {
      obsidian: { '--bg-base': '#09090b', '--bg-card': 'rgba(24, 24, 27, 0.78)', '--border-color': 'rgba(63, 63, 70, 0.65)', '--text-main': '#f4f4f5', '--accent': '#10b981', '--pattern-color': 'rgba(16, 185, 129, 0.08)' },
      cyber:    { '--bg-base': '#020617', '--bg-card': 'rgba(15, 23, 42, 0.78)', '--border-color': 'rgba(56, 189, 248, 0.3)', '--text-main': '#f8fafc', '--accent': '#06b6d4', '--pattern-color': 'rgba(6, 182, 212, 0.1)' },
      matrix:   { '--bg-base': '#000000', '--bg-card': 'rgba(5, 20, 10, 0.84)', '--border-color': 'rgba(34, 197, 94, 0.35)', '--text-main': '#dcfce7', '--accent': '#22c55e', '--pattern-color': 'rgba(34, 197, 94, 0.12)' },
      light:    { '--bg-base': '#f4f4f5', '--bg-card': 'rgba(255, 255, 255, 0.86)', '--border-color': 'rgba(212, 212, 216, 0.9)', '--text-main': '#18181b', '--accent': '#059669', '--pattern-color': 'rgba(5, 150, 105, 0.08)', '--placeholder': '#3f3f46' }
    };

`;
