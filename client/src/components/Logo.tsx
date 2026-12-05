/** Litmus mark: a test strip, blue on top, turning red at the base. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="9" y="3" width="14" height="26" rx="4" fill="var(--brand)" />
      <path d="M9 18h14v7a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="var(--red)" />
      <rect x="12" y="6.5" width="3" height="8" rx="1.5" fill="#fff" opacity=".45" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span>Litmus</span>
    </span>
  );
}
