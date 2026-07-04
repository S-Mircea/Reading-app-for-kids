const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#f472b6', '#818cf8']

/**
 * Celebratory confetti burst. No-op when the user prefers reduced motion
 * or outside a browser environment.
 */
export function fireConfetti(count = 50): void {
  if (typeof document === 'undefined') return
  if (typeof Element.prototype.animate !== 'function') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div')
    const size = 6 + Math.random() * 6
    piece.style.cssText = `
      position: fixed;
      width: ${size}px;
      height: ${size}px;
      background: ${COLORS[Math.floor(Math.random() * COLORS.length)]};
      top: -12px;
      left: ${Math.random() * 100}vw;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      z-index: 10001;
      pointer-events: none;
    `
    document.body.appendChild(piece)

    const duration = 1800 + Math.random() * 1200
    const sway = (Math.random() - 0.5) * 220

    const animation = piece.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${sway}px, ${window.innerHeight + 40}px) rotate(${Math.random() * 720}deg)`,
          opacity: 0,
        },
      ],
      { duration, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' }
    )
    animation.onfinish = () => piece.remove()
  }
}
