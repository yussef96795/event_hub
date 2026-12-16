import { Injectable, computed, inject, signal } from '@angular/core';
import { Reservation } from '../modeles/reservation';
import { Evenements } from './evenement';
import { Session } from './session';

@Injectable({ providedIn: 'root' })
export class Reservations {
  private _reservations = signal<Reservation[]>([]);
  readonly reservations = this._reservations.asReadonly();

  private session = inject(Session);
  private evenements = inject(Evenements);

  readonly mesReservations = computed(() =>
    this._reservations().filter((r) => r.email === this.session.utilisateur()?.email)
  );

  estReserve(evenementId: number): boolean {
    return this.mesReservations().some((r) => r.evenementId === evenementId);
  }

  reserver(evenementId: number, nbPlaces: number, telephone: string): Reservation | null {
    const utilisateur = this.session.utilisateur();
    if (!utilisateur) {
      return null;
    }

    const evenement = this.evenements.trouver(evenementId);
    if (!evenement) {
      return null;
    }

    if (
      nbPlaces <= 0 ||
      this.estReserve(evenementId) ||
      evenement.date < new Date() ||
      evenement.placesReservees + nbPlaces > evenement.capacite
    ) {
      return null;
    }

    const id = Math.max(0, ...this._reservations().map((r) => r.id)) + 1;
    const reservation: Reservation = {
      id,
      email: utilisateur.email,
      evenementId,
      nbPlaces,
      telephone,
      dateReservation: new Date(),
    };

    this._reservations.update((liste) => [...liste, reservation]);
    this.evenements.modifierPlacesReservees(evenementId, nbPlaces);
    return reservation;
  }

  annuler(reservationId: number): void {
    const reservation = this._reservations().find((r) => r.id === reservationId);
    if (!reservation) {
      return;
    }

    this._reservations.update((liste) => liste.filter((r) => r.id !== reservationId));
    this.evenements.modifierPlacesReservees(reservation.evenementId, -reservation.nbPlaces);
  }
}