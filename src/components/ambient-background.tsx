/**
 * The light in the room: two soft glows (emerald up top, warm gold low) and a fine grain,
 * fixed behind every screen. Colors come from --ambient-1/2 so each theme sets its own mood.
 * Static on purpose: no animation runs behind a workout.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-[30vh] left-1/2 h-[70vh] w-[140vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--ambient-1),transparent)]" />
      <div className="absolute -right-[30vw] -bottom-[25vh] h-[60vh] w-[90vw] rounded-[50%] bg-[radial-gradient(closest-side,var(--ambient-2),transparent)]" />
      <div
        className="absolute inset-0 mix-blend-soft-light"
        style={{
          opacity: 'var(--grain-opacity)',
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  )
}
