// Ícones e adesivos desenhados em SVG (sem emoji)

type P = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IcCasa = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-5h4v5" />
  </svg>
);

export const IcRecibo = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </svg>
);

export const IcPessoas = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M16.5 14.5c2.4.2 4 1.8 4.5 4.5" />
  </svg>
);

export const IcCartao = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 10h19M6 15h4" />
  </svg>
);

export const IcMic = ({ className = "h-7 w-7" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="9" y="2.5" width="6" height="12" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" />
  </svg>
);

export const IcParar = ({ className = "h-7 w-7" }: P) => (
  <svg viewBox="0 0 24 24" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" />
  </svg>
);

export const IcEsq = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={3}>
    <path d="m15 5-7 7 7 7" />
  </svg>
);

export const IcDir = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={3}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const IcX = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={3}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IcCheck = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={3.2}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
);

export const IcCalendario = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

export const IcAlerta = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M12 3 2 20h20z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
);

/* ---------- adesivos ---------- */

export const AdEstrela = ({ className = "h-12 w-12", cor = "#ffd23f" }: P & { cor?: string }) => (
  <svg viewBox="0 0 64 64" className={className}>
    <path
      d="M32 4l7.6 17.4L58 23.5 44 36.3l4.1 18.7L32 45.3 15.9 55l4.1-18.7L6 23.5l18.4-2.1z"
      fill={cor}
      stroke="#1b1b2f"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const AdBrilho = ({ className = "h-8 w-8", cor = "#14d3c2" }: P & { cor?: string }) => (
  <svg viewBox="0 0 64 64" className={className}>
    <path
      d="M32 3c2.5 15 7 20 26 29-19 9-23.5 14-26 29-2.5-15-7-20-26-29C25 23 29.5 18 32 3z"
      fill={cor}
      stroke="#1b1b2f"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const AdCoracao = ({ className = "h-10 w-10", cor = "#ff4fa3" }: P & { cor?: string }) => (
  <svg viewBox="0 0 64 64" className={className}>
    <path
      d="M32 56S6 41 6 22.5C6 13.5 12.8 7 21 7c5 0 9 2.6 11 6.5C34 9.6 38 7 43 7c8.2 0 15 6.5 15 15.5C58 41 32 56 32 56z"
      fill={cor}
      stroke="#1b1b2f"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path d="M17 19c1.5-3 4-4 6-4" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" />
  </svg>
);

export const AdCelular = ({ className = "h-16 w-16" }: P) => (
  <svg viewBox="0 0 64 64" className={className}>
    <rect x="18" y="4" width="28" height="26" rx="5" fill="#ff4fa3" stroke="#1b1b2f" strokeWidth="3" />
    <rect x="23" y="9" width="18" height="14" rx="2" fill="#14d3c2" stroke="#1b1b2f" strokeWidth="2.5" />
    <rect x="18" y="32" width="28" height="28" rx="5" fill="#ff4fa3" stroke="#1b1b2f" strokeWidth="3" />
    {[0, 1, 2].map((l) =>
      [0, 1, 2].map((c) => (
        <circle key={`${l}${c}`} cx={25 + c * 7} cy={40 + l * 6.5} r="2.2" fill="#ffd23f" stroke="#1b1b2f" strokeWidth="1.5" />
      )),
    )}
    <path d="M44 4V0" stroke="#1b1b2f" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
