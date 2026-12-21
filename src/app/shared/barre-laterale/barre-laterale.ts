import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { AGENTS, estAgent } from '../../core/referentiel';

/** Menu de gauche, présent sur toutes les pages : choix de l'agent. */
@Component({
  selector: 'app-barre-laterale',
  imports: [RouterLink],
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
    </nav>
  `,
  styleUrl: './barre-laterale.scss',
})
export class BarreLaterale {
  protected readonly preferences = inject(Preferences);
  protected readonly agents = AGENTS;

  protected choisir(evenement: Event): void {
    const valeur = (evenement.target as HTMLSelectElement).value;
    if (estAgent(valeur)) this.preferences.choisirAgent(valeur);
  }
}
