import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { FiltresMemoire } from './core/filtres-memoire';
import { paramsValides } from './core/params.guard';
import { estAgent } from './core/referentiel';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Line-ups Valorant',
    loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'fiche/:id',
    title: 'Fiche · Line-ups Valorant',
    loadComponent: () => import('./pages/fiche/page-fiche').then((m) => m.PageFiche),
  },
  {
    // /sova → dernière map et dernier side mémorisés pour Sova
    // (redirectTo et canMatch ne peuvent pas aller ensemble : l'agent est vérifié ici.)
    path: ':agent',
    pathMatch: 'full',
    redirectTo: ({ params }) => {
      const agent = params['agent'];
      if (!estAgent(agent)) return '/';
      const { map, side } = inject(FiltresMemoire).lire(agent);
      return `/${agent}/${map}/${side}`;
    },
  },
  {
    path: ':agent/:map/:side',
    canMatch: [paramsValides],
    title: 'Line-ups Valorant',
    loadComponent: () => import('./pages/agent/page-agent').then((m) => m.PageAgent),
  },
  { path: '**', redirectTo: '' },
];
