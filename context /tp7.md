SEMAINE 7 · FORMATION ANGULAR 22
TP 7 — Consommation d'une API REST
Septième atelier pratique : HttpClient, RxJS, états de chargement et intercepteur
DURÉE
3h
MODE
Binôme conseillé
LIVRABLE
Dépôt Git
Contexte et objectifs
Au TP6, vos services gardent les données en mémoire : un rechargement de la page efface toutes les
inscriptions. Cette séance branche l'application sur une API REST avec HttpClient et les Observables RxJS.
Comme annoncé au TP6, la source des données ne change que dans les services ; en revanche, les
composants doivent s'adapter, car une réponse réseau n'est plus immédiate.
Vous allez démarrer une API simulée avec json-server, écrire un intercepteur, gérer les trois états d'un
appel (chargement, erreur, succès) et réaliser un CRUD complet sur les inscriptions. Les opérations de
l'application se traduiront ainsi en requêtes HTTP :
REQUÊTE HTTP MÉTHODE DU SERVICE OPÉRATION
GET /cours Catalogue.lister() Lire la liste
GET /cours/:id Catalogue.trouver(id) Lire un cours
GET
/inscriptions?utilisateur=... Inscriptions.charger() Lire mes inscriptions
POST /inscriptions Inscriptions.ajouter() Créer
PATCH /inscriptions/:id Inscriptions.modifierNiveau() Modifier
DELETE /inscriptions/:id Inscriptions.annuler() Supprimer
Durée indicative : 3h. Gardez l'onglet Réseau (Network) des outils de développement ouvert pendant tout le
TP : vous y verrez chaque requête partir.
Avant de commencer
▪ Avoir terminé le TP6 : services Catalogue, Inscriptions et Session fonctionnels
▪ Avoir suivi la présentation de la séance (HttpClient, Observable, subscribe, pipe et tap, intercepteurs)
▪ Disposer de deux terminaux : l'un pour l'API, l'autre pour ng serve
Ce TP suit la structure de la correction du TP6 : les modèles sont dans models/, les données dans data/, et les classes
s'appellent ListeCours, DetailCours, PageDetail, etc. Adaptez les chemins d'import si votre arborescence diffère.
Étapes pas à pas
ÉTAPE 1 · Préparer l'API simulée
json-server transforme un simple fichier JSON en API REST complète. La version est volontairement figée
pour conserver des identifiants numériques :
npm install --save-dev json-server@0.17.4
Créez à la racine du projet (à côté de package.json) le fichier db.json :
{
"cours": [
{ "id": 1, "titre": "Angular 22", "categorie": "Front-end", "duree": "24h",
"places": 12 },
{ "id": 2, "titre": "TypeScript", "categorie": "Langage", "duree": "16h",
"places": 8 },
{ "id": 3, "titre": "Node.js", "categorie": "Back-end", "duree": "20h",
"places": 15 },
{ "id": 4, "titre": "Bases de données SQL", "categorie": "Back-end", "duree":
"18h", "places": 10 },
{ "id": 5, "titre": "HTML et CSS", "categorie": "Front-end", "duree": "12h",
"places": 20 }
],
"inscriptions": []
}
Les deux cours ajoutés (SQL, HTML et CSS) permettront de vérifier que la liste vient bien de l'API. Dans
package.json, ajoutez un script dans la section scripts :
"api": "json-server --watch db.json --port 3000",
Démarrez l'API dans un premier terminal et laissez-la tourner :
npm run api
Vérification
Ouvrez http://localhost:3000/cours dans le navigateur : vous voyez les cinq cours en JSON. Testez aussi
/cours/2 (un cours) et /cours/99 (réponse vide, code 404). L'API gère le CORS : Angular pourra l'appeler
depuis le port 4200.
ÉTAPE 2 · Activer HttpClient et créer l'intercepteur
Un intercepteur est une fonction qui voit passer toutes les requêtes HTTP sortantes. Le vôtre ajoutera
l'adresse de l'API devant chaque URL, pour que les services écrivent simplement '/cours'.
ng generate interceptor interceptors/api
Le CLI crée api-interceptor.ts. Remplacez son contenu :
import { HttpInterceptorFn } from '@angular/common/http';
const API = 'http://localhost:3000';
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
// Une requête est immuable : on en crée une copie modifiée
const requete = req.clone({ url: API + req.url });
console.log(`[API] ${req.method} ${requete.url}`);
return next(requete);
};
Enregistrez ensuite le client HTTP et l'intercepteur dans app.config.ts :
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { apiInterceptor } from './interceptors/api-interceptor';
export const appConfig: ApplicationConfig = {
providers: [
provideBrowserGlobalErrorListeners(),
provideRouter(routes, withComponentInputBinding()),
provideHttpClient(withInterceptors([apiInterceptor])),
],
};
Piège fréquent
Sans provideHttpClient(), l'injection de HttpClient échoue avec l'erreur NullInjectorError : No provider
for HttpClient. C'est le premier réflexe à avoir en cas de blocage.
ÉTAPE 3 · Connecter le service Catalogue
Dans catalogue.ts, les méthodes ne renvoient plus des données mais des Observable : une description
de la requête à effectuer.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Cours } from '../models/cours';
@Injectable({ providedIn: 'root' })
export class Catalogue {
private http = inject(HttpClient);
lister(): Observable<Cours[]> {
return this.http.get<Cours[]>('/cours');
}
trouver(id: number): Observable<Cours> {
return this.http.get<Cours>(`/cours/${id}`);
}
}
Supprimez l'import de COURS, le constructeur et son console.log de l'expérience du TP6. À ce stade,
l'application ne compile plus : les composants attendent encore des tableaux. Les étapes 4 et 5 corrigent
cela.
À retenir
Un Observable HTTP est paresseux : aucune requête ne part tant que personne n'appelle subscribe()
dessus. Écrire this.catalogue.lister() seul ne fait rien.
ÉTAPE 4 · Afficher la liste avec ses états de chargement et d'erreur
Un appel réseau a trois issues possibles : en cours, échec, succès. Chacune a besoin d'un affichage. Ajoutez
d'abord deux styles partagés à la fin de src/styles.css :
.info { color: #6b6b7b; font-style: italic; }
.alerte-erreur {
background: #fdecef; border-left: 4px solid #dd0031; color: #c3002f;
padding: 12px 16px; max-width: 520px;
}
Dans liste-cours.ts, l'état devient un ensemble de signals renseignés quand la réponse arrive :
import { Component, EventEmitter, OnInit, Output, inject, signal } from
'@angular/core';
import { RouterLink } from '@angular/router';
import { Cours } from '../../models/cours';
import { Catalogue } from '../../services/catalogue';
export class ListeCours implements OnInit {
private catalogue = inject(Catalogue);
@Output() coursSelectionne = new EventEmitter<Cours>();
coursActif: Cours | null = null;
cours = signal<Cours[]>([]);
chargement = signal(true);
erreur = signal('');
ngOnInit() {
this.catalogue.lister().subscribe({
next: (liste) => {
this.cours.set(liste);
this.chargement.set(false);
},
error: () => {
this.erreur.set("Impossible de charger les cours. L'API est-elle démarrée
?");
this.chargement.set(false);
},
});
}
selectionner(c: Cours) {
this.coursActif = c;
this.coursSelectionne.emit(c);
}
}
Supprimez l'import de COURS, devenu inutile. Dans liste-cours.html, entourez la liste des trois cas :
@if (chargement()) {
<p class="info">Chargement des cours...</p>
} @else if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
} @else {
<section class="liste-cours">
@for (c of cours(); track c.id) {
<article class="carte-cours" [class.actif]="c === coursActif"
(click)="selectionner(c)">
<h2>{{ c.titre }}</h2>
<p>Catégorie : {{ c.categorie }}</p>
<p>Durée : {{ c.duree }}</p>
<p>Places disponibles : {{ c.places }}</p>
<a [routerLink]="['/cours', c.id]">Voir le détail</a>
</article>
} @empty {
<p>Aucun cours disponible.</p>
}
</section>
}
Pourquoi des signals ?
Votre application n'utilise pas zone.js (il n'apparaît pas dans package.json) : Angular ne rafraîchit
l'écran qu'après un événement ou un changement de signal. Une réponse HTTP arrive hors de tout
événement : une simple propriété modifiée dans subscribe() ne s'afficherait donc pas. Le signal
prévient Angular automatiquement.
Testez : la liste affiche maintenant cinq cours. Arrêtez l'API (Ctrl+C dans le premier terminal) puis rechargez
la page : le message d'erreur doit remplacer la liste. Redémarrez l'API avant de continuer. Pour voir le
message de chargement, activez la limitation du débit (Throttling : « Slow 4G ») dans l'onglet Réseau.
ÉTAPE 5 · Adapter la page de détail
Dans page-detail.ts, le cours est lu une fois au démarrage du composant. On distingue ici un cours
inexistant (code 404) d'une API injoignable :
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cours } from '../../models/cours';
import { DetailCours } from '../../composants/detail-cours/detail-cours';
import { Catalogue } from '../../services/catalogue';
@Component({
selector: 'app-page-detail',
imports: [DetailCours, RouterLink],
templateUrl: './page-detail.html',
styleUrl: './page-detail.css',
})
export class PageDetail implements OnInit {
private catalogue = inject(Catalogue);
@Input() id = '';
cours = signal<Cours | null>(null);
chargement = signal(true);
erreur = signal('');
ngOnInit() {
this.catalogue.trouver(Number(this.id)).subscribe({
next: (c) => {
this.cours.set(c);
this.chargement.set(false);
},
error: (e: HttpErrorResponse) => {
this.erreur.set(e.status === 404
? "Ce cours n'existe pas."
: "Impossible de joindre l'API.");
this.chargement.set(false);
},
});
}
}
Et dans page-detail.html :
@if (chargement()) {
<p class="info">Chargement du cours...</p>
} @else if (cours(); as c) {
<app-detail-cours [cours]="c"></app-detail-cours>
<a [routerLink]="['/cours', c.id, 'inscription']">S'inscrire à ce cours</a>
<br/>
} @else {
<p class="alerte-erreur">{{ erreur() }}</p>
}
<a routerLink="/cours">← Retour au catalogue</a>
Vérifiez /cours/2 (affiché), /cours/99 (« Ce cours n'existe pas ») puis, API arrêtée, /cours/2 (« Impossible de
joindre l'API »). L'onglet Réseau montre le code de réponse de chaque cas.
ÉTAPE 6 · Adapter le modèle et connecter le service Inscriptions
L'API attribue elle-même l'identifiant de chaque inscription, et le JSON ne transporte pas d'objet Date : la
date voyage sous forme de texte ISO. Mettez à jour models/inscription-cours.ts :
export interface InscriptionCours {
id: number; // attribué par l'API à la création
utilisateur: string; // nom de l'utilisateur connecté
coursId: number;
nom: string;
email: string;
niveau: string;
date: string; // date ISO (ex. 2026-11-20T09:30:00.000Z)
}
// Ce que le formulaire fournit : l'API et le service complètent le reste
export type NouvelleInscription = Omit<InscriptionCours, 'id' | 'utilisateur'>;
Réécrivez ensuite inscriptions.ts. Le signal liste est conservé : il sert de copie locale, synchronisée
avec l'API, ce qui garde le compteur du menu et la méthode estInscrit fonctionnels sans changement.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { InscriptionCours, NouvelleInscription } from '../models/inscription-cours';
import { Session } from './session';
@Injectable({ providedIn: 'root' })
export class Inscriptions {
private http = inject(HttpClient);
private session = inject(Session);
private _liste = signal<InscriptionCours[]>([]);
readonly liste = this._liste.asReadonly();
// READ : les inscriptions de l'utilisateur connecté
charger(): Observable<InscriptionCours[]> {
return this.http
.get<InscriptionCours[]>('/inscriptions', { params: { utilisateur:
this.session.nom() } })
.pipe(tap((liste) => this._liste.set(liste)));
}
// CREATE
ajouter(donnees: NouvelleInscription): Observable<InscriptionCours> {
const nouvelle = { ...donnees, utilisateur: this.session.nom() };
return this.http
.post<InscriptionCours>('/inscriptions', nouvelle)
.pipe(tap((creee) => this._liste.update((l) => [...l, creee])));
}
// UPDATE
modifierNiveau(id: number, niveau: string): Observable<InscriptionCours> {
return this.http
.patch<InscriptionCours>(`/inscriptions/${id}`, { niveau })
.pipe(tap((maj) => this._liste.update((l) => l.map((i) => (i.id === id ? maj :
i)))));
}
// DELETE
annuler(id: number): Observable<unknown> {
return this.http
.delete(`/inscriptions/${id}`)
.pipe(tap(() => this._liste.update((l) => l.filter((i) => i.id !== id))));
}
estInscrit(coursId: number): boolean {
return this._liste().some((i) => i.coursId === coursId);
}
vider() {
this._liste.set([]);
}
}
pipe() enchaîne des opérateurs sur un Observable. tap() exécute un effet de bord quand la réponse
arrive, ici la mise à jour du signal, sans modifier la réponse. Notez aussi qu'un service peut en injecter un
autre : Inscriptions dépend de Session pour connaître l'utilisateur.
ÉTAPE 7 · Charger les inscriptions à la connexion
Les inscriptions appartiennent à un utilisateur : on les charge dès que la connexion est établie. Dans
connexion.ts, injectez le service, ajoutez un signal d'erreur et modifiez seConnecter() :
import { Component, Input, inject, signal } from '@angular/core';
import { Inscriptions } from '../../services/inscriptions';
private inscriptions = inject(Inscriptions);
erreur = signal('');
seConnecter() {
this.session.connecter(this.nom);
this.inscriptions.charger().subscribe({
next: () => this.router.navigateByUrl(this.retour || '/mes-inscriptions'),
error: () => this.erreur.set('Connexion établie, mais vos inscriptions sont
inaccessibles (API arrêtée ?).'),
});
}
Ajoutez l'affichage de l'erreur à la fin de connexion.html :
@if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
}
À la déconnexion, la copie locale doit être vidée. Dans app.ts, la méthode deconnecter() devient :
deconnecter() {
this.session.deconnecter();
this.inscriptions.vider();
this.router.navigateByUrl('/');
}
ÉTAPE 8 · Brancher le formulaire d'inscription
Dans inscription.ts, le cours est lui aussi lu depuis l'API, et l'envoi du formulaire devient une requête
POST. Supprimez l'import de COURS et le getter cours, puis rendez le service public (le template l'utilise) et
ajoutez ces éléments :
import { signal } from '@angular/core';
import { Catalogue } from '../../services/catalogue';
private catalogue = inject(Catalogue);
inscriptions = inject(Inscriptions);
cours = signal<Cours | null>(null);
confirmation = signal('');
envoiEnCours = signal(false);
erreur = signal('');
ngOnInit() {
this.form.patchValue({ nom: this.session.nom() });
this.catalogue.trouver(Number(this.id)).subscribe({
next: (c) => this.cours.set(c),
error: () => this.erreur.set('Ce cours est introuvable.'),
});
}
Remplacez ensuite envoyer(). Le bouton est bloqué pendant l'envoi pour éviter un double clic :
envoyer() {
const cours = this.cours();
if (this.form.invalid || !cours) {
this.form.markAllAsTouched();
return;
}
const v = this.form.getRawValue();
this.envoiEnCours.set(true);
this.erreur.set('');
this.inscriptions.ajouter({
coursId: cours.id,
nom: v.nom ?? '',
email: v.email ?? '',
niveau: v.niveau ?? '',
date: new Date().toISOString(),
}).subscribe({
next: () => {
this.confirmation.set(`Merci ${v.nom} ! Votre inscription à « ${cours.titre} »
est enregistrée.`);
this.form.reset();
this.envoiEnCours.set(false);
},
error: () => {
this.erreur.set("L'inscription a échoué. Réessayez dans un instant.");
this.envoiEnCours.set(false);
},
});
}
Enfin, dans inscription.html, adaptez la structure autour du formulaire (le contenu de la balise <form>
reste identique, sauf le bouton) :
@if (cours(); as c) {
<h1>Inscription : {{ c.titre }}</h1>
@if (confirmation()) {
<p class="succes">{{ confirmation() }}</p>
<a routerLink="/mes-inscriptions">Voir mes inscriptions</a>
} @else if (inscriptions.estInscrit(c.id)) {
<p class="succes">Vous êtes déjà inscrit à ce cours.</p>
<a routerLink="/mes-inscriptions">Voir mes inscriptions</a>
} @else {
@if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
}
<form [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
<!-- ... les champs du TP5, inchangés ... -->
<button type="submit" [disabled]="envoiEnCours()">
{{ envoiEnCours() ? 'Envoi en cours...' : 'Valider mon inscription' }}
</button>
</form>
}
} @else if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
} @else {
<p class="info">Chargement du cours...</p>
}
Inscrivez-vous à un cours, puis ouvrez http://localhost:3000/inscriptions : l'inscription y est enregistrée, avec
son identifiant. Le fichier db.json a lui aussi été modifié par l'API.
ÉTAPE 9 · Annuler et modifier une inscription
Dans mes-inscriptions.ts, le titre du cours n'est plus accessible de façon synchrone : on charge la liste
des cours, puis on cherche dedans. On ajoute aussi l'annulation (DELETE) et le changement de niveau
(PATCH).
import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cours } from '../../models/cours';
import { Session } from '../../services/session';
import { Catalogue } from '../../services/catalogue';
import { Inscriptions } from '../../services/inscriptions';
export class MesInscriptions implements OnInit {
session = inject(Session);
private catalogue = inject(Catalogue);
inscriptions = inject(Inscriptions);
cours = signal<Cours[]>([]);
erreur = signal('');
niveaux = [
{ valeur: 'debutant', libelle: 'Débutant' },
{ valeur: 'intermediaire', libelle: 'Intermédiaire' },
{ valeur: 'avance', libelle: 'Avancé' },
];
ngOnInit() {
this.catalogue.lister().subscribe({
next: (l) => this.cours.set(l),
error: () => this.erreur.set('Impossible de charger les cours.'),
});
}
titre(coursId: number): string {
return this.cours().find((c) => c.id === coursId)?.titre ?? 'Cours inconnu';
}
annuler(id: number) {
this.inscriptions.annuler(id).subscribe({
error: () => this.erreur.set("L'annulation a échoué."),
});
}
changerNiveau(id: number, niveau: string) {
this.inscriptions.modifierNiveau(id, niveau).subscribe({
error: () => this.erreur.set('La modification a échoué.'),
});
}
}
Et dans mes-inscriptions.html :
<h1>Mes inscriptions</h1>
<p>Bonjour {{ session.nom() }}</p>
@if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
}
@for (i of inscriptions.liste(); track i.id) {
<article class="carte-inscription">
<h2>{{ titre(i.coursId) }}</h2>
<p>Inscrit le {{ i.date | date:'dd/MM/yyyy' }}</p>
<label>Niveau :
<select #sel (change)="changerNiveau(i.id, sel.value)">
@for (n of niveaux; track n.valeur) {
<option [value]="n.valeur" [selected]="n.valeur === i.niveau">{{ n.libelle
}}</option>
}
</select>
</label>
<button (click)="annuler(i.id)">Annuler l'inscription</button>
</article>
} @empty {
<p>Aucune inscription pour le moment. <a routerLink="/cours">Parcourir le
catalogue</a></p>
}
Piège fréquent
Si vous écrivez this.inscriptions.annuler(id) sans .subscribe(), il ne se passe rien : aucune requête n'est
envoyée et aucune erreur n'apparaît. Tout appel à une méthode du service qui renvoie un Observable
doit être suivi d'un subscribe().
ÉTAPE 10 · Tester le scénario complet
▪ Connectez-vous avec un nom, puis inscrivez-vous à deux cours : le compteur du menu passe à 2
▪ Dans « Mes inscriptions », changez le niveau d'une inscription et vérifiez la requête PATCH dans l'onglet
Réseau, puis le contenu de db.json
▪ Annulez une inscription : requête DELETE, la carte disparaît et le compteur diminue
▪ Déconnectez-vous puis reconnectez-vous avec le même nom : vos inscriptions sont retrouvées (elles
viennent de l'API)
▪ Connectez-vous avec un autre nom : la liste est vide, car l'API filtre sur l'utilisateur
▪ Rechargez la page (F5) puis reconnectez-vous : les inscriptions ont survécu, contrairement au TP6
▪ Arrêtez l'API et tentez une inscription : un message d'erreur s'affiche, sans plantage
ÉTAPE 11 · Nettoyer et commit
Le fichier data/cours.ts n'a plus d'utilité : la source des cours est désormais l'API. Supprimez-le, puis
vérifiez qu'aucun import n'y fait plus référence :
grep -r "data/cours" src
ng build
Le premier résultat doit être vide (sous Windows, utilisez plutôt la recherche globale de VS Code) et la
compilation doit réussir. Validez enfin votre travail, en incluant db.json et le script de l'API :
git add .
git commit -m "TP7 : API REST avec json-server, HttpClient, intercepteur et CRUD des
inscriptions"
git push
Pour aller plus loin
▪ Quand une inscription est créée ou annulée, mettez à jour les places du cours (PATCH /cours/:id) en
enchaînant les deux requêtes avec l'opérateur switchMap.
▪ Ajoutez l'opérateur retry(1) au chargement de la liste pour retenter automatiquement une fois en
cas d'échec.
▪ Complétez l'intercepteur pour mesurer et afficher en console la durée de chaque requête, ou écrivez un
second intercepteur qui journalise toutes les erreurs HTTP.
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP7, contenant le fichier db.json et une
application dont les cours et les inscriptions passent par une API REST.
Critères de réussite
☐ L'API démarre avec npm run api et répond sur http://localhost:3000/cours
☐ provideHttpClient et l'intercepteur sont enregistrés ; les services écrivent des URL relatives
☐ Catalogue et Inscriptions renvoient des Observables et n'utilisent plus de données locales
☐ La liste et le détail affichent trois états : chargement, erreur, succès
☐ Un cours inexistant (404) et une API arrêtée donnent deux messages différents
☐ Les quatre opérations CRUD sur les inscriptions fonctionnent et sont visibles dans l'onglet Réseau
☐ Les inscriptions persistent après un rechargement de la page et sont propres à chaque utilisateur
☐ Chaque subscribe() est présent et gère le cas d'erreur
☐ Le dépôt Git contient un commit dédié à ce TP