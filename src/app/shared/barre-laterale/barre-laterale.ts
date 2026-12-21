import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Preferences } from '../../core/preferences';
import { AGENTS, estAgent } from '../../core/referentiel';
import { ModaleConnexion } from '../modale-connexion/modale-connexion';

/** Menu de gauche, présent sur toutes les pages : choix de l'agent et connexion. */
@Component({
  selector: 'app-barre-laterale',
  imports: [RouterLink, ModaleConnexion],
  template: `
    <nav class="barre">
      <a class="marque" routerLink="/">Line-ups Valorant</a>
      <label class="champ">
        <span>Agent</span>
        <select [value]="preferences.agent()" (change)="choisir($event)">
          @for (agent of agents; track agent.id) {
            <option [value]="agent.id">{{ agent.nom }}</option>
          }
        </select>
      </label>
      <div class="compte">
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
  protected readonly agents = AGENTS;
  protected readonly connexionOuverte = signal(false);

  protected choisir(evenement: Event): void {
    const valeur = (evenement.target as HTMLSelectElement).value;
    if (estAgent(valeur)) this.preferences.choisirAgent(valeur);
  }

  protected async deconnecter(): Promise<void> {
    try {
      await this.auth.deconnecter();
    } catch {
      // Hors ligne : la session locale reste ; on réessaiera plus tard.
    }
  }
}
