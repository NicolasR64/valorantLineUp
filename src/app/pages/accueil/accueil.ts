import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AGENTS } from '../../core/referentiel';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil {
  protected readonly agents = AGENTS;
}
