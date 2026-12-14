SEMAINE 4 · FORMATION ANGULAR 22
TP 4 — Navigation et routage
Quatrième atelier pratique : Router, routes paramétrées, lazy loading et guard
DURÉE
3h
MODE
Individuel
LIVRABLE
Dépôt Git
Contexte et objectifs
Jusqu'ici, tout votre catalogue vit sur une seule page. Cette séance le transforme en véritable application
multi-écrans grâce à l'Angular Router : chaque écran a sa propre URL, le détail d'un cours s'ouvre depuis la
liste, et une page réservée aux utilisateurs connectés est protégée par un guard.
À la fin du TP, votre application aura la structure de navigation suivante :
URL ÉCRAN PARTICULARITÉ
/ Accueil Page d'entrée avec un lien vers le catalogue
/cours Catalogue La liste filtrable et triable du TP3
/cours/:id Détail d'un cours Route paramétrée : l'id vient de l'URL
/connexion Connexion Formulaire minimal (nom d'utilisateur)
/mes-inscriptions Mes inscriptions Protégée par un guard, chargée en lazy loading
/** Page introuvable Route joker pour les URL inconnues
Durée indicative : 3h, soit toute la séance. Le travail est découpé en onze étapes courtes ; faites un test dans
le navigateur dès que le TP vous y invite.
Avant de commencer
▪ Avoir terminé le TP3 : liste filtrable et triable, badges, pied de page en @defer
▪ Avoir suivi la présentation de la séance (routes, routerLink, paramètres, lazy loading, guards
fonctionnels)
▪ Partir du même dépôt Git que les TP précédents
Les noms de classes ci-dessous suivent la convention du CLI (par exemple Accueil pour accueil.ts). Si le nom d'une de vos
classes existantes diffère (ListeCoursComponent, EnTete...), adaptez simplement les imports.
Étapes pas à pas
ÉTAPE 1 · Partager les données entre les écrans
La liste et le détail seront bientôt deux écrans différents : ils ont besoin de lire la même source de données,
et chaque cours doit avoir un identifiant pour figurer dans l'URL. Créez le fichier
src/app/donnees/cours.ts :
export interface Cours {
id: number;
titre: string;
categorie: string;
duree: string;
places: number;
// gardez ici les autres champs de votre TP2 (description, etc.)
}
export const COURS: Cours[] = [
{ id: 1, titre: 'Angular 22', categorie: 'Front-end', duree: '24h', places: 12 },
{ id: 2, titre: 'TypeScript', categorie: 'Langage', duree: '16h', places: 8 },
{ id: 3, titre: 'Node.js', categorie: 'Back-end', duree: '20h', places: 15 },
// ... reprenez les cours de votre TP, en ajoutant un id unique à chacun
];
Mettez ensuite à jour le code existant : dans liste-cours.ts, supprimez l'ancienne interface Cours et le
tableau local, puis écrivez import { Cours, COURS } from '../../donnees/cours'; et cours:
Cours[] = COURS;. Faites le même changement d'import dans detail-cours.ts, filtre-cours.ts et
tri-cours.ts.
Vérification
Lancez ng serve : l'application doit afficher exactement la même chose qu'à la fin du TP3. Si ce n'est
pas le cas, corrigez les imports avant de continuer.
ÉTAPE 2 · Générer les pages
Chaque écran de l'application est un composant standalone. Regroupez-les dans un dossier pages :
ng generate component pages/accueil
ng generate component pages/page-detail
ng generate component pages/connexion
ng generate component pages/mes-inscriptions
ng generate component pages/introuvable
Le catalogue, lui, n'a pas besoin d'une nouvelle page : on réutilisera directement le composant liste-
cours du TP3.
Remplissez les deux pages les plus simples. Dans accueil.html :
<h1>Catalogue de cours et inscriptions</h1>
<p>Parcourez les formations disponibles et inscrivez-vous en quelques clics.</p>
<a routerLink="/cours">Voir le catalogue</a>
Dans accueil.ts, ajoutez RouterLink (importé depuis @angular/router) au tableau imports. Dans
introuvable.html :
<h1>Page introuvable</h1>
<p>Cette adresse ne correspond à aucun écran de l'application.</p>
<a routerLink="/">Retour à l'accueil</a>
Là aussi, ajoutez RouterLink aux imports de introuvable.ts.
Piège fréquent
Sans l'import de RouterLink dans le composant, routerLink est traité comme un simple attribut HTML :
le lien ne fait rien, sans toujours afficher d'erreur. Si un lien reste inerte, vérifiez d'abord cet import.
ÉTAPE 3 · Déclarer les routes
Ouvrez src/app/app.routes.ts (généré par le CLI) et associez chaque URL à son composant :
import { Routes } from '@angular/router';
import { Accueil } from './pages/accueil/accueil';
import { PageDetail } from './pages/page-detail/page-detail';
import { Connexion } from './pages/connexion/connexion';
import { Introuvable } from './pages/introuvable/introuvable';
import { ListeCoursComponent } from './composants/liste-cours/liste-cours';
export const routes: Routes = [
{ path: '', component: Accueil, title: 'Accueil' },
{ path: 'cours', component: ListeCoursComponent, title: 'Catalogue' },
{ path: 'cours/:id', component: PageDetail, title: 'Détail du cours' },
{ path: 'connexion', component: Connexion, title: 'Connexion' },
{ path: '**', component: Introuvable, title: 'Page introuvable' },
];
Deux règles à retenir : un path ne commence jamais par /, et la route joker ** doit toujours être la
dernière, car le Router retient la première route qui correspond. La partie :id est un paramètre : /cours/2
donnera l'id 2.
ÉTAPE 4 · Activer le Router dans l'application
Dans src/app/app.config.ts, vérifiez que les routes sont fournies, et ajoutez l'option qui transforme les
paramètres d'URL en entrées de composant :
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
export const appConfig: ApplicationConfig = {
providers: [provideRouter(routes, withComponentInputBinding())],
};
Grâce à withComponentInputBinding(), le paramètre :id de l'URL sera reçu directement dans un
@Input() id du composant, comme vous l'avez fait en semaine 2 pour la communication parent-enfant.
ÉTAPE 5 · Ajouter le menu et la zone d'affichage
Le composant racine n'affiche plus qu'un cadre : l'en-tête, un menu, <router-outlet> (l'emplacement où
s'affiche l'écran de la route courante) et le pied de page différé. Remplacez le contenu de app.html :
<app-en-tete></app-en-tete>
<nav class="menu">
<a routerLink="/" routerLinkActive="actif" [routerLinkActiveOptions]="{ exact:
true }">Accueil</a>
<a routerLink="/cours" routerLinkActive="actif">Catalogue</a>
<a routerLink="/mes-inscriptions" routerLinkActive="actif">Mes inscriptions</a>
<a routerLink="/connexion" routerLinkActive="actif">Connexion</a>
</nav>
<main>
<router-outlet />
</main>
@defer (on viewport) {
<app-pied-page></app-pied-page>
} @placeholder {
<div class="pied-page-placeholder">...</div>
} @loading {
<p>Chargement...</p>
}
Mettez à jour imports dans app.ts : RouterOutlet, RouterLink, RouterLinkActive (depuis
@angular/router), plus vos composants EnTete et PiedPage existants. Supprimez aussi tout ce qui
concernait l'ancienne sélection de cours (propriété coursSelectionne, méthode onSelectionCours) : le
détail passe désormais par l'URL.
Pour que la page active se voie, ajoutez ce CSS dans app.css :
.menu { display: flex; gap: 8px; padding: 12px 24px; background: #1b1b2f; }
.menu a { color: #fff; text-decoration: none; padding: 6px 14px; border-radius: 6px;
}
.menu a:hover { background: #262640; }
.menu a.actif { background: #dd0031; }
main { padding: 24px; }
La classe actif est ajoutée automatiquement par routerLinkActive sur le lien de la page courante.
L'option exact: true évite que « Accueil » reste actif sur toutes les pages (toutes les URL commencent par
/).
ÉTAPE 6 · Relier la liste au détail
Dans liste-cours.html, ajoutez un lien à la fin de chaque carte, avant la balise </article> :
<a [routerLink]="['/cours', c.id]">Voir le détail</a>
Ajoutez RouterLink aux imports de liste-cours.ts. Le tableau ['/cours', c.id] est assemblé en
/cours/1, /cours/2... Vous pouvez supprimer le (click)="selectionner(c)" de la carte, devenu
inutile.
Écrivez maintenant la page de détail. Dans page-detail.ts :
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COURS, Cours } from '../../donnees/cours';
import { DetailCoursComponent } from '../../composants/detail-cours/detail-cours';
@Component({
selector: 'app-page-detail',
imports: [DetailCoursComponent, RouterLink],
templateUrl: './page-detail.html',
styleUrl: './page-detail.css',
})
export class PageDetail {
// Rempli automatiquement avec le :id de l'URL (c'est une chaîne de caractères)
@Input() id = '';
get cours(): Cours | undefined {
return COURS.find(c => c.id === Number(this.id));
}
}
Et dans page-detail.html :
@if (cours) {
<app-detail-cours [cours]="cours"></app-detail-cours>
} @else {
<p>Ce cours n'existe pas.</p>
}
<a routerLink="/cours">← Retour au catalogue</a>
Nous réutilisons le composant detail-cours du TP2 sans le modifier : c'est tout l'intérêt d'avoir découpé l'application en
composants.
ÉTAPE 7 · Tester la navigation
ng serve --open
Vérifiez les points suivants avant de poursuivre :
▪ Le menu fait passer d'un écran à l'autre sans recharger la page, et le lien actif est en rouge
▪ Un clic sur « Voir le détail » ouvre /cours/1, /cours/2... avec le bon cours
▪ Le bouton précédent du navigateur fonctionne comme sur un vrai site
▪ /cours/999 affiche « Ce cours n'existe pas », et /nimporte-quoi affiche la page introuvable
Le lien « Mes inscriptions » ne mène nulle part pour l'instant : sa route sera ajoutée à l'étape 9.
ÉTAPE 8 · Créer une session utilisateur et la page de connexion
Pour protéger une page, l'application doit savoir si l'utilisateur est connecté. Générez un petit service :
ng generate service services/session
Les services seront étudiés en détail en semaine 6 : recopiez simplement ce code dans session.ts. Le
signal est une valeur réactive qu'on lit en l'appelant comme une fonction, par exemple connecte()
(notion approfondie en semaine 8).
import { Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class Session {
connecte = signal(false);
nom = signal('');
connecter(nom: string) {
this.nom.set(nom);
this.connecte.set(true);
}
deconnecter() {
this.nom.set('');
this.connecte.set(false);
}
}
Dans connexion.ts :
import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Session } from '../../services/session';
@Component({
selector: 'app-connexion',
imports: [FormsModule],
templateUrl: './connexion.html',
styleUrl: './connexion.css',
})
export class Connexion {
private session = inject(Session);
private router = inject(Router);
// Reçoit le paramètre ?retour=... de l'URL (renseigné par le guard, étape 9)
@Input() retour = '';
nom = '';
seConnecter() {
this.session.connecter(this.nom);
this.router.navigateByUrl(this.retour || '/mes-inscriptions');
}
}
Et dans connexion.html :
<h1>Connexion</h1>
<input [(ngModel)]="nom" placeholder="Votre nom">
<button (click)="seConnecter()" [disabled]="!nom">Se connecter</button>
Pour terminer, faites afficher « Déconnexion » à la place de « Connexion » quand l'utilisateur est connecté.
Dans app.ts, ajoutez :
session = inject(Session);
private router = inject(Router);
deconnecter() {
this.session.deconnecter();
this.router.navigateByUrl('/');
}
(sans oublier les imports de inject, Router et Session.) Puis, dans app.html, remplacez le lien «
Connexion » du menu par :
@if (session.connecte()) {
<button (click)="deconnecter()">Déconnexion ({{ session.nom() }})</button>
} @else {
<a routerLink="/connexion" routerLinkActive="actif">Connexion</a>
}
ÉTAPE 9 · Protéger une route avec un guard et la charger en lazy loading
Générez d'abord le guard. Quand le CLI demande le type, choisissez CanActivate :
ng generate guard guards/auth
Le fichier créé est auth-guard.ts. Un guard fonctionnel est une simple fonction qui renvoie true (accès
autorisé) ou une redirection :
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '../services/session';
export const authGuard: CanActivateFn = (route, state) => {
const session = inject(Session);
const router = inject(Router);
if (session.connecte()) {
return true;
}
// Redirige vers /connexion en mémorisant la page demandée
return router.createUrlTree(['/connexion'], { queryParams: { retour: state.url }
});
};
Complétez la page mes-inscriptions.html avec un contenu minimal (les vraies inscriptions arriveront
avec les formulaires en semaine 5) ; ajoutez Session via inject dans mes-inscriptions.ts sous le nom
session :
<h1>Mes inscriptions</h1>
<p>Bonjour {{ session.nom() }}, vos inscriptions apparaîtront ici.</p>
Enfin, ajoutez la route dans app.routes.ts, avant la route joker :
import { authGuard } from './guards/auth-guard';
{
path: 'mes-inscriptions',
loadComponent: () =>
import('./pages/mes-inscriptions/mes-inscriptions').then(m =>
m.MesInscriptions),
canActivate: [authGuard],
title: 'Mes inscriptions',
},
Deux nouveautés dans cette route : canActivate branche le guard, et loadComponent avec un import()
dynamique demande à Angular de ne télécharger ce composant que lorsqu'on visite la page (lazy loading).
Cela permet de garder un chargement initial léger. Notez que, contrairement aux autres routes, il n'y a plus
d'import du composant en haut du fichier.
ÉTAPE 10 · Tester la protection et le lazy loading
Déroulez ce scénario dans le navigateur :
▪ Sans être connecté, cliquez sur « Mes inscriptions » : vous êtes redirigé vers /connexion et l'URL
contient ?retour=%2Fmes-inscriptions
▪ Saisissez un nom et validez : vous arrivez directement sur « Mes inscriptions », avec votre nom affiché
▪ Cliquez sur « Déconnexion » puis retapez /mes-inscriptions dans la barre d'adresse : le guard vous
renvoie à la connexion
Pour constater le lazy loading, ouvrez les outils de développement (F12), onglet Réseau (Network), videz la
liste, puis visitez « Mes inscriptions » : un fichier JavaScript supplémentaire est téléchargé à ce moment
précis, et pas avant.
Le rechargement de la page (F5) réinitialise la session, car elle n'est conservée qu'en mémoire. C'est volontaire à ce
stade.
ÉTAPE 11 · Commit
git add .
git commit -m "TP4 : routage, route parametree, lazy loading et guard"
git push
Pour aller plus loin
Si vous avez terminé en avance, ajoutez dans app.routes.ts une redirection { path: 'catalogue',
redirectTo: 'cours', pathMatch: 'full' } afin que l'ancienne adresse /catalogue continue de
fonctionner. Placez-la avant la route joker, puis testez-la.
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP4, contenant une application à plusieurs
écrans dont une route protégée.
Critères de réussite
☐ Les routes sont déclarées dans app.routes.ts et le menu utilise routerLink et routerLinkActive
☐ Le composant racine contient un router-outlet et la navigation ne recharge pas la page
☐ Cliquer sur un cours ouvre /cours/:id avec le bon cours, et un id inconnu affiche un message
☐ Une URL inconnue affiche la page introuvable (route ** placée en dernier)
☐ La route /mes-inscriptions est protégée par un guard fonctionnel qui redirige vers /connexion
☐ Après la connexion, l'utilisateur est renvoyé sur la page qu'il avait demandée
☐ Le composant mes-inscriptions est chargé en lazy loading (visible dans l'onglet Réseau)
☐ Le dépôt Git contient un commit dédié à ce TP