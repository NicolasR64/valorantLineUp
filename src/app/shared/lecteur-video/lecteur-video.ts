import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { urlIntegrationYoutube } from '../../core/youtube';

@Component({
  selector: 'app-lecteur-video',
  template: `
    @if (src(); as url) {
      <div class="cadre">
        <iframe
          [src]="url"
          title="Vidéo de la line-up"
          allow="encrypted-media; picture-in-picture; fullscreen"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>
      </div>
    } @else {
      <p class="vide">Pas de vidéo</p>
    }
  `,
  styleUrl: './lecteur-video.scss',
})
export class LecteurVideo {
  readonly lien = input<string>();
  private readonly sanitizer = inject(DomSanitizer);

  /** Seule une URL reconstruite à partir d'un ID validé est marquée comme sûre. */
  protected readonly src = computed<SafeResourceUrl | null>(() => {
    const url = urlIntegrationYoutube(this.lien());
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
}
