import { Component } from '@angular/core';

/** Petits carrés lumineux semés dans le fond : positions fixes (en %), tailles en px. */
const CARRES = [
  [12, 18, 3],
  [27, 64, 2],
  [60, 96, 6],
  [41, 82, 3],
  [48, 31, 2],
  [56, 72, 8],
  [63, 14, 3],
  [69, 47, 2],
  [74, 88, 6],
  [81, 26, 3],
  [86, 61, 2],
  [91, 39, 8],
  [95, 12, 3],
  [22, 92, 2],
  [52, 55, 3],
  [38, 40, 2],
] as const;

/**
 * Décor de fond commun à toutes les pages, inspiré de doc/design/inspiration-valorant-redesign.png :
 * grand V pâle, carrés lumineux, filets et micro-textes. Purement décoratif.
 */
@Component({
  selector: 'app-decor',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg class="v" viewBox="0 0 100 90" preserveAspectRatio="xMidYMid meet">
      <path d="M2 2 L2 30 L44 88 L70 88 Z" />
      <path d="M98 2 L98 30 L80 54 L56 54 Z" />
    </svg>

    <span class="filet horizontal"></span>
    <span class="filet vertical"></span>

    @for (c of carres; track $index) {
      <span
        class="carre"
        [class.creux]="c[2] >= 6"
        [class.scintille]="$index % 4 === 0"
        [style.left.%]="c[0]"
        [style.top.%]="c[1]"
        [style.width.px]="c[2]"
        [style.height.px]="c[2]"
        [style.animation-delay.s]="$index * 0.7"
      ></span>
    }

    <p class="micro haut-droite">Line-ups Valorant · Réf. 2026 / 12 · Base tactique</p>
    <p class="micro bas-droite">
      Velor tasque ombrin kaelis vor, astren dumal etheris quon varneth. Ilum sorae dexit morna kel
      ventra, oshar tivel nemb drau. Saevir · Kyphan · Odrel.
    </p>
    <p class="micro bas-gauche">SYS // GRID 07-B — v2</p>
    <p class="micro verticale">Tactical line-up database // Attaque — Défense</p>
  `,
  styleUrl: './decor.scss',
})
export class Decor {
  protected readonly carres = CARRES;
}
