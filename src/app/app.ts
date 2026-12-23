import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarreLaterale } from './shared/barre-laterale/barre-laterale';
import { Decor } from './shared/decor/decor';

@Component({
  imports: [RouterOutlet, BarreLaterale, Decor],
  selector: 'app-root',
  template: `
    <app-decor />
    <div class="coque">
      <app-barre-laterale class="laterale" />
      <div class="contenu"><router-outlet /></div>
    </div>
  `,
  styles: `
    .coque {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 220px 1fr;
      min-height: 100vh;
    }
    .laterale {
      position: sticky;
      top: 0;
      height: 100vh;
      border-right: 1px solid rgb(var(--accent-rgb) / 30%);
      background: var(--surface-laterale);
      box-shadow: 0 0 24px rgb(var(--accent-rgb) / 10%);
    }
    .contenu {
      min-width: 0;
    }
    @media (max-width: 699px) {
      .coque {
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr;
      }
      .laterale {
        z-index: 1;
        height: auto;
        border-right: 0;
        border-bottom: 1px solid rgb(var(--accent-rgb) / 30%);
      }
    }
  `,
})
export class App {}
