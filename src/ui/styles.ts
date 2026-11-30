export const ADMIN_CSS = `    :root {
      --bg-base: #09090b;
      --bg-card: rgba(24, 24, 27, 0.78);
      --border-color: rgba(63, 63, 70, 0.65);
      --text-main: #f4f4f5;
      --text-muted: #a1a1aa;
      --placeholder: #a1a1aa;
      --accent: #10b981;
      --pattern-color: rgba(16, 185, 129, 0.08);
    }
    body {
      background-color: var(--bg-base);
      color: var(--text-main);
      background-size: cover;
      background-position: center;
      background-attachment: fixed;
      transition: background-color 0.25s ease, color 0.25s ease;
    }
    input::placeholder, textarea::placeholder {
      color: var(--placeholder) !important;
      opacity: 1;
    }
    .glass-panel {
      background-color: var(--bg-card);
      border-color: var(--border-color);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }
    .bg-pattern-grid {
      background-image: linear-gradient(to right, var(--pattern-color) 1px, transparent 1px),
                        linear-gradient(to bottom, var(--pattern-color) 1px, transparent 1px);
      background-size: 32px 32px;
    }
    .bg-pattern-dots {
      background-image: radial-gradient(var(--pattern-color) 1.5px, transparent 1.5px);
      background-size: 20px 20px;
    }
    .bg-pattern-aurora {
      background-image: radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.18), transparent 40%),
                        radial-gradient(circle at 85% 80%, rgba(99, 102, 241, 0.18), transparent 45%);
    }
`;
