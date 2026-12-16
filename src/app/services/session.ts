import { Injectable, computed, signal } from '@angular/core';
import { Utilisateur } from '../modeles/utilisateur';

@Injectable({ providedIn: 'root' })
export class Session {
  private _utilisateur = signal<Utilisateur | null>(null);
  readonly utilisateur = this._utilisateur.asReadonly();

  readonly connecte = computed(() => this._utilisateur() !== null);
  readonly role = computed(() => this._utilisateur()?.role ?? null);
  readonly estOrganisateur = computed(() => this._utilisateur()?.role === 'organisateur');

  connecter(email: string, motDePasse: string): boolean {
    if (email === 'etudiant@iset.tn' && motDePasse === 'etudiant123') {
      this._utilisateur.set({
        email: 'etudiant@iset.tn',
        nom: 'Étudiant ISET',
        role: 'etudiant',
      });
      return true;
    }

    if (email === 'club@iset.tn' && motDePasse === 'club123') {
      this._utilisateur.set({
        email: 'club@iset.tn',
        nom: 'Responsable Club',
        role: 'organisateur',
      });
      return true;
    }

    return false;
  }

  deconnecter(): void {
    this._utilisateur.set(null);
  }
}