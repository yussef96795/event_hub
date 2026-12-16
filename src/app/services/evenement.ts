import { Injectable, signal } from '@angular/core';
import { EVENEMENTS } from '../donnees/evenement';
import { Evenement } from '../modeles/evenement';

@Injectable({ providedIn: 'root' })
export class Evenements {
  private _evenements = signal<Evenement[]>(EVENEMENTS);
  readonly evenements = this._evenements.asReadonly();

  trouver(id: number): Evenement | undefined {
    return this._evenements().find((e) => e.id === id);
  }

  ajouter(donnees: Omit<Evenement, 'id' | 'placesReservees'>): Evenement {
    const id = Math.max(0, ...this._evenements().map((e) => e.id)) + 1;
    const nouveau: Evenement = {
      ...donnees,
      id,
      placesReservees: 0,
    };

    this._evenements.update((liste) => [...liste, nouveau]);
    return nouveau;
  }

  modifierPlacesReservees(id: number, delta: number): void {
    this._evenements.update((liste) =>
      liste.map((e) =>
        e.id === id ? { ...e, placesReservees: e.placesReservees + delta } : e
      )
    );
  }
}
