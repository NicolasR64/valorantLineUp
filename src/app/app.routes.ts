import { Routes } from '@angular/router';
import { mapValide } from './core/map.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Line-ups Valorant',
    loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'map/:map',
    canMatch: [mapValide],
    title: 'Line-ups Valorant',
    loadComponent: () => import('./pages/map/page-map').then((m) => m.PageMap),
  },
  { path: '**', redirectTo: '' },
];
