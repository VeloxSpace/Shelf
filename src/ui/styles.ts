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
    .back-to-top {
      position: fixed;
      right: 1.5rem;
      bottom: 1.5rem;
      z-index: 40;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 9999px;
      background-color: var(--accent);
      color: #09090b;
      font-size: 1.25rem;
      font-weight: 700;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
      border: none;
      opacity: 0;
      pointer-events: none;
      transform: translateY(8px);
      transition: opacity 0.25s ease, transform 0.25s ease;
      cursor: pointer;
    }
    .back-to-top.visible {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0);
    }
    .back-to-top:hover {
      filter: brightness(1.1);
    }
    .badge-expired { background-color: rgba(239, 68, 68, 0.18); color: #f87171; }
    .badge-ttl     { background-color: rgba(245, 158, 11, 0.18); color: #fbbf24; }
    .badge-pwd     { background-color: rgba(244, 63, 94, 0.18); color: #fb7185; }
    .badge-geo     { background-color: rgba(99, 102, 241, 0.18); color: #a5b4fc; }
    [data-theme="light"] .badge-expired { color: #dc2626; }
    [data-theme="light"] .badge-ttl     { color: #b45309; }
    [data-theme="light"] .badge-pwd     { color: #e11d48; }
    [data-theme="light"] .badge-geo     { color: #4f46e5; }
`;
