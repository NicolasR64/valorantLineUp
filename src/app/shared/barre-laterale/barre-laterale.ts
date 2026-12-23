import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Preferences } from '../../core/preferences';
import { PRESENTATION_AGENTS, imageParDefaut } from '../../core/presentation-agents';
import { AGENTS } from '../../core/referentiel';
import { ModaleConnexion } from '../modale-connexion/modale-connexion';

/** Menu de gauche, présent sur toutes les pages : choix de l'agent et connexion. */
@Component({
  selector: 'app-barre-laterale',
  imports: [RouterLink, ModaleConnexion],
  template: `
    <nav class="barre">
      <div class="tete">
        <a class="marque" routerLink="/">Line-ups Valorant</a>
        <span class="palette" aria-hidden="true">
          @for (agent of agents; track agent.id) {
            <span [style.--c1]="agent.couleurs[0]" [style.--c2]="agent.couleurs[1]"></span>
          }
        </span>
        <span class="micro" aria-hidden="true">Agent // sélection</span>
      </div>
      <div class="agents" role="group" aria-label="Agent">
        @for (agent of agents; track agent.id) {
          <button
            type="button"
            class="agent"
            [class.actif]="agent.id === preferences.agent()"
            [attr.aria-pressed]="agent.id === preferences.agent()"
            [style.--c1]="agent.couleurs[0]"
            [style.--c2]="agent.couleurs[1]"
            (click)="preferences.choisirAgent(agent.id)"
          >
            <img [src]="agent.icone" alt="" (error)="imageParDefaut($event)" />
            <span class="nom">{{ agent.nom }}</span>
          </button>
        }
      </div>
      <div class="compte">
        <span class="micro" aria-hidden="true">Base tactique · v2</span>
        @if (auth.connecte()) {
          <span class="connecte" [title]="auth.utilisateur()?.email ?? ''">Connecté</span>
          <button type="button" (click)="deconnecter()">Se déconnecter</button>
        } @else {
          <button type="button" (click)="connexionOuverte.set(true)">Se connecter</button>
        }
      </div>
    </nav>
    <app-modale-connexion [ouverte]="connexionOuverte()" (fermer)="connexionOuverte.set(false)" />
  `,
  styleUrl: './barre-laterale.scss',
})
export class BarreLaterale {
  protected readonly preferences = inject(Preferences);
  protected readonly auth = inject(AuthService);
  protected readonly agents = AGENTS.map((a) => ({ ...a, ...PRESENTATION_AGENTS[a.id] }));
  protected readonly connexionOuverte = signal(false);
  protected readonly imageParDefaut = imageParDefaut;

  protected async deconnecter(): Promise<void> {
    try {
      await this.auth.deconnecter();
    } catch {
      // Hors ligne : la session locale reste ; on réessaiera plus tard.
    }
  }
}
