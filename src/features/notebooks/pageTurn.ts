const moving = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const timing = { duration: 260, easing: 'cubic-bezier(.22, 1, .36, 1)' };

/**
 * Keeps a picture of the current page on screen while the next editor loads, so nothing flashes.
 * Returns the function that turns from the picture to the new page.
 */
export function holdPage(host: HTMLElement, direction: 1 | -1) {
  const area = host.querySelector<HTMLElement>('[data-page]');
  if (!area) return () => {};
  const picture = area.cloneNode(true) as HTMLElement;
  picture.removeAttribute('data-page');
  const canvases = picture.querySelectorAll('canvas');
  area.querySelectorAll('canvas').forEach((canvas, i) => {
    if (canvas.width && canvas.height) canvases[i].getContext('2d')?.drawImage(canvas, 0, 0);
  });
  // Placed over the page area, measured from the positioned page layout around it.
  Object.assign(picture.style, { position: 'absolute', left: `${area.offsetLeft}px`, top: `${area.offsetTop}px`, width: `${area.offsetWidth}px`, height: `${area.offsetHeight}px`, pointerEvents: 'none', zIndex: '5' });
  picture.inert = true;
  host.append(picture);

  let done = false;
  const turn = () => {
    if (done) return;
    done = true;
    const shift = moving() ? 48 * direction : 0;
    const out = picture.animate([{ opacity: 1, translate: '0' }, { opacity: 0, translate: `${-shift}px` }], { ...timing, fill: 'forwards' });
    out.onfinish = () => picture.remove();
    host.querySelector('[data-page]')?.animate([{ opacity: 0, translate: `${shift}px` }, { opacity: 1, translate: '0' }], timing);
  };
  // Never leave the picture behind if the new page fails to report that it is ready.
  window.setTimeout(turn, 1200);
  return turn;
}
