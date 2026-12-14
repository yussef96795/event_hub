SEMAINE 3 · FORMATION ANGULAR 22
TP 3 — Filtrage, tri et chargement différé
Troisième atelier pratique : @for, @if, @switch, @defer et les pipes
DURÉE
2h30 / 3h
MODE
Individuel
LIVRABLE
Dépôt Git
Contexte et objectifs
Vous reprenez l'écran liste + détail construit au TP2. Cette séance porte sur la nouvelle syntaxe de contrôle
de flux et les pipes : rendre le catalogue filtrable et triable, distinguer visuellement les catégories, et différer
le chargement d'une partie de la page.
Vous allez écrire deux pipes personnalisés (filtrage et tri), utiliser @switch pour des badges de catégorie, et
@defer pour charger le pied de page à la demande.
Durée indicative : 2h30 sur les 3h de la séance.
Avant de commencer
▪ Avoir terminé le TP2 : écran liste + détail fonctionnel, avec le type Cours partagé
▪ Avoir suivi la présentation de la séance (@if, @for, @switch, @defer, pipes intégrés et personnalisés)
▪ Partir du même dépôt Git que les TP précédents
Même binôme que les séances précédentes conseillé, pour garder la continuité sur le code.
Étapes pas à pas
ÉTAPE 1 · Créer un pipe de filtrage
ng generate pipe pipes/filtre-cours
Dans filtre-cours.ts, implémentez le filtrage par titre :
import { Pipe, PipeTransform } from '@angular/core';
import { Cours } from '../composants/liste-cours/liste-cours';
@Pipe({ name: 'filtreCours' })
export class FiltreCoursPipe implements PipeTransform {
transform(cours: Cours[], recherche: string): Cours[] {
if (!recherche) return cours;
const q = recherche.toLowerCase();
return cours.filter(c => c.titre.toLowerCase().includes(q));
}
}
ÉTAPE 2 · Créer un pipe de tri
ng generate pipe pipes/tri-cours
Dans tri-cours.ts, triez par titre selon le sens demandé :
import { Pipe, PipeTransform } from '@angular/core';
import { Cours } from '../composants/liste-cours/liste-cours';
@Pipe({ name: 'triCours' })
export class TriCoursPipe implements PipeTransform {
transform(cours: Cours[], sens: 'asc' | 'desc' = 'asc'): Cours[] {
const copie = [...cours].sort((a, b) => a.titre.localeCompare(b.titre));
return sens === 'desc' ? copie.reverse() : copie;
}
}
ÉTAPE 3 · Ajouter les contrôles de recherche et de tri
Dans liste-cours.ts, ajoutez deux propriétés liées par ngModel :
export class ListeCoursComponent {
recherche = '';
tri: 'asc' | 'desc' = 'asc';
// ... coursActif, coursSelectionne, cours, selectionner() inchangés
}
N'oubliez pas d'ajouter FormsModule (pour ngModel) ainsi que FiltreCoursPipe et TriCoursPipe aux
imports du composant standalone liste-cours.ts.
Dans liste-cours.html, ajoutez les champs au-dessus de la liste :
<div class="controles">
<input [(ngModel)]="recherche" placeholder="Rechercher un cours...">
<select [(ngModel)]="tri">
<option value="asc">Titre A → Z</option>
<option value="desc">Titre Z → A</option>
</select>
</div>
ÉTAPE 4 · Appliquer les pipes dans la boucle @for
Toujours dans liste-cours.html, enchaînez les deux pipes sur la source de la boucle :
<section class="liste-cours">
@for (c of cours | filtreCours:recherche | triCours:tri; track c.titre) {
<article class="carte-cours" [class.actif]="c === coursActif"
(click)="selectionner(c)">
<h2>{{ c.titre }}</h2>
<p>Durée : {{ c.duree }}</p>
<p>Places disponibles : {{ c.places }}</p>
</article>
} @empty {
<p class="liste-vide">Aucun cours ne correspond à la recherche.</p>
}
</section>
Le bloc @empty s'affiche automatiquement quand la liste filtrée est vide.
ÉTAPE 5 · Badge de catégorie avec @switch
Dans la même carte, remplacez l'affichage de la catégorie par un badge coloré :
@switch (c.categorie) {
@case ('Front-end') { <span class="badge badge--frontend">{{ c.categorie |
uppercase }}</span> }
@case ('Back-end') { <span class="badge badge--backend">{{ c.categorie | uppercase
}}</span> }
@case ('Langage') { <span class="badge badge--langage">{{ c.categorie | uppercase
}}</span> }
@default { <span class="badge badge--autre">{{ c.categorie | uppercase }}</span> }
}
Le pipe intégré uppercase met le texte du badge en majuscules sans toucher à la donnée d'origine.
ÉTAPE 6 · Charger le pied de page avec @defer
Dans app.html, différez l'affichage du pied de page jusqu'à ce qu'il entre dans le viewport :
<app-en-tete></app-en-tete>
<app-liste-cours (coursSelectionne)="onSelectionCours($event)"></app-liste-cours>
<app-detail-cours [cours]="coursSelectionne"></app-detail-cours>
@defer (on viewport) {
<app-pied-page></app-pied-page>
} @placeholder {
<div class="pied-page-placeholder">...</div>
} @loading {
<p>Chargement...</p>
}
ÉTAPE 7 · Lancer et vérifier
ng serve --open
Testez la recherche et le tri, vérifiez le message @empty avec une recherche sans résultat, observez les
badges de catégorie, et faites défiler la page pour voir le pied de page se charger.
ÉTAPE 8 · Commit
git add .
git commit -m "TP3 : filtrage, tri, badges et chargement differe (pipes, @switch,
@defer)"
git push
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP3, contenant une liste filtrable et triable.
Critères de réussite
☐ Taper dans le champ de recherche filtre la liste en direct
☐ Le sélecteur de tri ordonne les cours par titre (A → Z / Z → A)
☐ filtreCours et triCours sont bien des pipes personnalisés (@Pipe, PipeTransform)
☐ Le bloc @empty s'affiche quand aucun cours ne correspond à la recherche
☐ Chaque catégorie affiche un badge distinct via @switch
☐ Le pied de page se charge via @defer (on viewport) avec un @placeholder
☐ Le dépôt Git contient un commit dédié à ce TP