/** Ouvre un <dialog> en modale (avec repli si showModal n'existe pas). */
export function ouvrirDialog(d: HTMLDialogElement): void {
  if (d.open) return;
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

/**
 * Ferme un <dialog>. Le navigateur émet alors l'événement « close », que les
 * composants écoutent ; le repli le déclenche lui-même.
 */
export function fermerDialog(d: HTMLDialogElement): void {
  if (!d.open) return;
  if (typeof d.close === 'function') {
    d.close();
  } else {
    d.removeAttribute('open');
    d.dispatchEvent(new Event('close'));
  }
}
