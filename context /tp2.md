SEMAINE 2 · FORMATION ANGULAR 22
TP 2 — Liste et détail d'un cours
Deuxième atelier pratique : data binding et communication parent-enfant
DURÉE
1h30 / 3h
MODE
Travail individuel
LIVRABLE
Dépôt Git
Contexte et objectifs
Vous reprenez le squelette construit au TP1 (en-tête, liste-cours, pied-page). Cette séance porte sur le data
binding et la communication parent-enfant : afficher le détail d'un cours lorsqu'on clique dessus dans la
liste.
Vous allez créer un composant detail-cours, le connecter à liste-cours via un événement personnalisé
(@Output), et lui transmettre le cours sélectionné via une propriété d'entrée (@Input). Le composant racine
orchestre cet échange.
Durée indicative : 2h30 sur les 3h de la séance.
Avant de commencer
▪ Avoir terminé le TP1 : projet catalogue-cours avec les composants en-tete, liste-cours et pied-page
fonctionnels
▪ Avoir suivi la présentation de la séance (interpolation, property binding, event binding,
@Input/@Output)
▪ Partir du même dépôt Git que le TP1 (nouvelle branche ou commit sur main, au choix)
Même binôme que la séance précédente conseillé, pour garder la continuité sur le code.
Étapes pas à pas
ÉTAPE 1 · Générer le composant Détail d'un cours
ng generate component composants/detail-cours
ÉTAPE 2 · Extraire un type Cours réutilisable
Dans liste-cours.ts, exportez une interface Cours et typez le tableau existant avec :
export interface Cours {
titre: string;
categorie: string;
duree: string;
places: number;
}
export class ListeCoursComponent {
cours: Cours[] = [
{ titre: 'Angular avancé', categorie: 'Front-end', duree: '12h', places: 8 },
{ titre: 'TypeScript pour développeurs', categorie: 'Langage', duree: '8h',
places: 15 },
{ titre: 'API REST avec Node.js', categorie: 'Back-end', duree: '16h', places: 6
},
{ titre: 'Git et travail collaboratif', categorie: 'Outils', duree: '4h',
places: 20 },
];
}
Ce type sera réutilisé par le composant detail-cours.
ÉTAPE 3 · Émettre la sélection depuis la liste
Toujours dans liste-cours.ts, ajoutez un @Output et une méthode de sélection :
import { Component, Output, EventEmitter } from '@angular/core';
export class ListeCoursComponent {
@Output() coursSelectionne = new EventEmitter<Cours>();
coursActif: Cours | null = null;
cours: Cours[] = [ /* ... inchangé ... */ ];
selectionner(c: Cours) {
this.coursActif = c;
this.coursSelectionne.emit(c);
}
}
Dans liste-cours.html, ajoutez l'événement de clic et une classe conditionnelle sur chaque carte :
<section class="liste-cours">
@for (c of cours; track c.titre) {
<article class="carte-cours" [class.actif]="c === coursActif"
(click)="selectionner(c)">
<h2>{{ c.titre }}</h2>
<p>Catégorie : {{ c.categorie }}</p>
<p>Durée : {{ c.duree }}</p>
<p>Places disponibles : {{ c.places }}</p>
</article>
}
</section>
(click) est de l'event binding ; [class.actif] est du property binding.
ÉTAPE 4 · Recevoir le cours sélectionné dans le détail
Dans detail-cours.ts :
import { Component, Input } from '@angular/core';
import { Cours } from '../liste-cours/liste-cours';
export class DetailCoursComponent {
@Input() cours: Cours | null = null;
}
Dans detail-cours.html, utilisez @if/@else pour gérer l'absence de sélection :
@if (cours) {
<aside class="detail-cours">
<h2>{{ cours.titre }}</h2>
<p>Catégorie : {{ cours.categorie }}</p>
<p>Durée : {{ cours.duree }}</p>
<p>Places disponibles : {{ cours.places }}</p>
</aside>
} @else {
<aside class="detail-cours detail-cours--vide">
<p>Sélectionnez un cours dans la liste pour voir son détail.</p>
</aside>
}
ÉTAPE 5 · Connecter le tout dans le composant racine
Dans app.ts, importez DetailCoursComponent et le type Cours, puis ajoutez un état local :
import { Cours } from './composants/liste-cours/liste-cours';
export class App {
coursSelectionne: Cours | null = null;
onSelectionCours(c: Cours) {
this.coursSelectionne = c;
}
}
Dans app.html, reliez les composants par binding :
<app-en-tete></app-en-tete>
<app-liste-cours (coursSelectionne)="onSelectionCours($event)"></app-liste-cours>
<app-detail-cours [cours]="coursSelectionne"></app-detail-cours>
<app-pied-page></app-pied-page>
ÉTAPE 6 · Un peu de style pour la sélection
Dans liste-cours.css, ajoutez une mise en évidence simple pour la carte active :
.carte-cours.actif {
border: 2px solid #dd0031;
background-color: #fdecef;
}
ÉTAPE 7 · Lancer et vérifier
ng serve --open
Cliquez sur différents cours dans la liste : le panneau détail doit se mettre à jour, et la carte cliquée doit se
distinguer visuellement. Vérifiez le message par défaut avant toute sélection.
ÉTAPE 8 · Commit
git add .
git commit -m "TP2 : liste et détail d'un cours (data binding, Input/Output)"
git push
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP2, contenant l'écran liste + détail fonctionnel.
Critères de réussite
☐ Cliquer sur un cours de la liste affiche son détail dans le composant detail-cours
☐ La communication utilise bien @Output/EventEmitter (liste → racine) et @Input (racine → détail)
☐ La carte sélectionnée est visuellement mise en évidence via [class.actif]
☐ Un message par défaut s'affiche tant qu'aucun cours n'est sélectionné (@if/@else)
☐ Le type Cours est utilisé de façon cohérente dans les trois composants concernés
☐ Le dépôt Git contient un commit dédié à ce TP