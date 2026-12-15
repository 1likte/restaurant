/**
 * Animates a copy of a product image flying from its card to the cart icon.
 * Pure DOM / Web Animations API, so it needs no React state.
 */
export function flyToCart(sourceEl: HTMLElement | null, targetId = 'cart-button') {
  if (typeof window === 'undefined' || !sourceEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const target = document.getElementById(targetId);
  if (!target) return;

  const from = sourceEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0 || to.width === 0) return;

  const ghost = document.createElement('div');
  const img = sourceEl.querySelector('img') as HTMLImageElement | null;
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    borderRadius: '14px',
    zIndex: '9999',
    pointerEvents: 'none',
    background: img ? `center / cover no-repeat url("${img.currentSrc || img.src}")` : '#d6ad65',
    boxShadow: '0 0 24px rgba(214,173,101,0.6)',
  } as Partial<CSSStyleDeclaration>);
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  const anim = ghost.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(0.5)`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.06)`, opacity: 0.2 },
    ],
    { duration: 750, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' }
  );
  anim.onfinish = () => ghost.remove();
  anim.oncancel = () => ghost.remove();
}
