// Feedback lives outside the button so that replacing a row or a sticker on
// click doesn't erase the tap. Modal dialogs own their own top-layer feedback.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function showTap(event) {
    const button = event.target.closest('button:enabled, #app-options summary');
    if (!button || event.button !== 0 || (event.type === 'pointerdown' && !event.isPrimary)) return;

    const dialog = button.closest('dialog');
    const rect = button.getBoundingClientRect();
    const parent = dialog?.getBoundingClientRect();
    const style = getComputedStyle(button);
    const tap = document.createElement('span');
    tap.className = 'ui-tap';
    tap.setAttribute('aria-hidden', 'true');
    Object.assign(tap.style, {
      left: (rect.left - (parent?.left ?? 0)) + 'px',
      top: (rect.top - (parent?.top ?? 0) + (dialog?.scrollTop ?? 0)) + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px',
      borderRadius: style.borderRadius,
      color: style.color
    });
    (dialog || document.body).appendChild(tap);

    if (reduced.matches) {
      setTimeout(() => tap.remove(), 150);
      return;
    }
    const x = event.type === 'click' ? rect.width / 2 : event.clientX - rect.left;
    const y = event.type === 'click' ? rect.height / 2 : event.clientY - rect.top;
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const ink = document.createElement('span');
    Object.assign(ink.style, {
      left: (x - radius) + 'px', top: (y - radius) + 'px',
      width: 2 * radius + 'px', height: 2 * radius + 'px'
    });
    tap.appendChild(ink);
    const fade = tap.animate([{ opacity: .55 }, { opacity: 0 }], { duration: 260, delay: 105, fill: 'forwards' });
    fade.onfinish = fade.oncancel = () => tap.remove();
  }

  document.addEventListener('pointerdown', showTap, { capture: true, passive: true });
  document.addEventListener('click', event => {
    if (event.detail === 0) showTap(event); // keyboard / accessibility activation
  }, true);

  // These labels are rewritten even when their value hasn't changed. Only
  // acknowledge new information, and skip the rapid automatic shuffle count.
  function followLabel(id, targetId = id) {
    const label = document.getElementById(id);
    const target = document.getElementById(targetId);
    let previous = label.textContent;
    let animation;
    new MutationObserver(() => {
      if (previous === label.textContent) return;
      previous = label.textContent;
      animation?.cancel();
      if (!previous || reduced.matches || (id === 'moves' && isShuffling)) return;
      animation = target.animate([
        { opacity: 0.48, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }).observe(label, { childList: true });
  }

  followLabel('game-title');
  followLabel('moves');
  followLabel('challenge-message');
  followLabel('guided-progress-label');
  followLabel('scan-progress', 'scan-instructions');
  followLabel('scan-face-editor-title', 'scan-face-editor');
})();
