import { Routes } from '@angular/router';
import { ListeEvenements } from './pages/liste-evenements/liste-evenements';
import { PageDetail } from './pages/page-detail/page-detail';
import { Connexion } from './pages/connexion/connexion';
import { Introuvable } from './pages/introuvable/introuvable';
import { authGuard } from './guards/auth-guard';
import { organisateurGuard } from './guards/organisateur-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'evenements',
    pathMatch: 'full',
  },
  {
    path: 'evenements',
    component: ListeEvenements,
    title: 'Catalogue',
  },
  {
    path: 'evenements/:id',
    component: PageDetail,
    title: "Détail de l'événement",
  },
  {
    path: 'connexion',
    component: Connexion,
    title: 'Connexion',
  },
  {
    path: 'mes-reservations',
    loadComponent: () =>
      import('./pages/mes-reservations/mes-reservations').then(
        (m) => m.MesReservations
      ),
    canActivate: [authGuard],
    title: 'Mes réservations',
  },
  {
    path: 'nouvel-evenement',
    loadComponent: () =>
      import('./pages/nouvel-evenement/nouvel-evenement').then(
        (m) => m.NouvelEvenement
      ),
    canActivate: [organisateurGuard],
    title: 'Nouvel événement',
  },
  {
    path: '**',
    component: Introuvable,
    title: 'Page introuvable',
  },
];