SEMAINE 8 · FORMATION ANGULAR 22
TP 8 — Gestion d'état avec les Signals
Huitième atelier pratique : signal, computed, effect, input() et output()
DURÉE
3h
MODE
Binôme conseillé
LIVRABLE
Dépôt Git
Contexte et objectifs
Votre application fonctionne, mais l'état est dispersé : chaque page recharge les cours pour elle-même, des
propriétés ordinaires côtoient des signals, et plusieurs opérations sont déclenchées à la main (charger les
inscriptions à la connexion, les vider à la déconnexion). Cette séance migre l'état du projet vers les Signals et
le centralise dans les services.
Vous utiliserez signal pour stocker un état, computed pour en dériver des valeurs, effect pour réagir à
un changement, ainsi que les API input() et output() qui remplacent les décorateurs @Input et
@Output. Le tableau suivant résume les changements :
BESOIN AVANT (TP7) APRÈS (TP8)
Cours chargés Une requête et trois signals dans
chaque composant
Un état unique dans le service
Catalogue
Entrées et sorties @Input et @Output input() et output()
Valeur dérivée Getters, pipes, code dans ngOnInit computed() : calcul mémorisé
Inscriptions et connexion charger() et vider() appelés à la main Un effect() qui se synchronise seul
Session au rechargement Perdue au rechargement (F5) Sauvegardée par un effect() dans
localStorage
Durée indicative : 3h. Faites un test dans le navigateur à la fin de chaque étape : la plupart des modifications
ne changent rien à l'affichage, ce qui est précisément ce qui prouve qu'elles sont correctes, hormis les
étapes 5, 6 et 8 qui ajoutent des fonctionnalités.
Avant de commencer
▪ Avoir terminé le TP7 : API json-server démarrée, services connectés, CRUD des inscriptions
▪ Avoir suivi la présentation de la séance (signal, computed, effect, input, output, bonnes pratiques)
▪ Démarrer l'API (npm run api) et l'application (ng serve) dans deux terminaux
Les noms de classes et chemins sont ceux de la correction (ListeCours, DetailCours, PageDetail, models/...). Adaptez-les
si les vôtres diffèrent.
Étapes pas à pas
ÉTAPE 1 · Centraliser l'état des cours dans le service Catalogue
Jusqu'ici, chaque composant appelle l'API pour lui-même. Le service va désormais porter l'état (la liste,
l'indicateur de chargement, l'erreur) et le fournir à tous sous forme de signals en lecture seule. Réécrivez
catalogue.ts :
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Cours } from '../models/cours';
@Injectable({ providedIn: 'root' })
export class Catalogue {
private http = inject(HttpClient);
private _cours = signal<Cours[]>([]);
private _chargement = signal(true);
private _erreur = signal('');
readonly cours = this._cours.asReadonly();
readonly chargement = this._chargement.asReadonly();
readonly erreur = this._erreur.asReadonly();
// Valeur dérivée : les catégories présentes, sans doublon
readonly categories = computed(() =>
[...new Set(this._cours().map((c) => c.categorie))].sort()
);
charger() {
this._chargement.set(true);
this._erreur.set('');
this.http.get<Cours[]>('/cours').subscribe({
next: (liste) => {
this._cours.set(liste);
this._chargement.set(false);
},
error: () => {
this._erreur.set("Impossible de charger les cours. L'API est-elle démarrée
?");
this._chargement.set(false);
},
});
}
trouver(id: number): Cours | undefined {
return this._cours().find((c) => c.id === id);
}
}
trouver() est redevenue synchrone, comme au TP6 : elle lit simplement le signal. Les méthodes lister()
et l'ancien trouver() basés sur des Observables disparaissent. La requête n'est plus lancée par les
composants : App la déclenche une seule fois, au démarrage. Dans app.ts :
import { Component, OnInit, inject } from '@angular/core';
import { Catalogue } from './services/catalogue';
export class App implements OnInit {
private catalogue = inject(Catalogue);
// ... le reste du composant inchangé
ngOnInit() {
this.catalogue.charger();
}
}
Pourquoi des signals en lecture seule ?
Le signal d'origine est privé et seul le service peut le modifier ; les composants reçoivent asReadonly()
et ne peuvent que le lire. C'est la même règle qu'au TP6 pour les inscriptions : un seul endroit modifie
l'état, donc un seul endroit à déboguer.
ÉTAPE 2 · Simplifier la liste des cours
La liste n'a plus de requête à gérer. Dans liste-cours.ts, elle lit l'état du service. Le sélecteur
coursActif devient un signal et la sortie utilise output() :
import { Component, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cours } from '../../models/cours';
import { Catalogue } from '../../services/catalogue';
@Component({
imports: [RouterLink],
selector: 'app-liste-cours',
styleUrl: './liste-cours.css',
templateUrl: './liste-cours.html',
})
export class ListeCours {
catalogue = inject(Catalogue);
coursSelectionne = output<Cours>(); // remplace @Output + EventEmitter
coursActif = signal<Cours | null>(null);
selectionner(c: Cours) {
this.coursActif.set(c);
this.coursSelectionne.emit(c);
}
}
Dans liste-cours.html, la liste lit directement les signals du service. Notez le bouton « Réessayer »,
rendu possible parce que charger() est publique :
@if (catalogue.chargement()) {
<p class="info">Chargement des cours...</p>
} @else if (catalogue.erreur()) {
<p class="alerte-erreur">{{ catalogue.erreur() }}</p>
<button (click)="catalogue.charger()">Réessayer</button>
} @else {
<section class="liste-cours">
@for (c of catalogue.cours(); track c.id) {
<article class="carte-cours" [class.actif]="c === coursActif()"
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
Vérifiez que le catalogue s'affiche comme avant. Arrêtez l'API puis rechargez : le message d'erreur et le
bouton apparaissent ; redémarrez l'API et cliquez sur « Réessayer ».
ÉTAPE 3 · Migrer le détail d'un cours vers input() et computed()
input() crée une entrée sous forme de signal : sa valeur se lit en l'appelant comme une fonction. Dans
detail-cours.ts :
import { Component, input } from '@angular/core';
import { Cours } from '../../models/cours';
export class DetailCours {
cours = input<Cours | null>(null); // remplace @Input() cours
}
Dans detail-cours.html, lisez-le avec des parenthèses (le reste du fichier est inchangé) :
@if (cours(); as c) {
<aside class="detail-cours">
<h2>{{ c.titre }}</h2>
<p>Catégorie : {{ c.categorie }}</p>
<p>Durée : {{ c.duree }}</p>
<p>Places disponibles : {{ c.places }}</p>
</aside>
} @else {
<!-- bloc @else inchangé -->
}
Dans page-detail.ts, l'identifiant de l'URL devient lui aussi un signal, et le cours est une valeur dérivée :
computed() la recalcule quand l'identifiant ou la liste des cours changent. Les deux appels à l'API du TP7 et
le ngOnInit disparaissent.
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DetailCours } from '../../composants/detail-cours/detail-cours';
import { Catalogue } from '../../services/catalogue';
@Component({
selector: 'app-page-detail',
imports: [DetailCours, RouterLink],
templateUrl: './page-detail.html',
styleUrl: './page-detail.css',
})
export class PageDetail {
catalogue = inject(Catalogue);
id = input.required<string>(); // reçoit le :id de l'URL
cours = computed(() => this.catalogue.trouver(Number(this.id())));
}
Et page-detail.html :
@if (catalogue.chargement()) {
<p class="info">Chargement du cours...</p>
} @else if (catalogue.erreur()) {
<p class="alerte-erreur">{{ catalogue.erreur() }}</p>
} @else if (cours(); as c) {
<app-detail-cours [cours]="c"></app-detail-cours>
<a [routerLink]="['/cours', c.id, 'inscription']">S'inscrire à ce cours</a>
<br/>
} @else {
<p class="alerte-erreur">Ce cours n'existe pas.</p>
}
<a routerLink="/cours">← Retour au catalogue</a>
Bonus de cette écriture : si l'identifiant de l'URL change alors que le composant reste affiché, le cours se met à jour tout
seul. Avec ngOnInit, il fallait s'en occuper à la main.
ÉTAPE 4 · Simplifier la page d'inscription
Même transformation dans inscription.ts : le cours devient un computed et l'appel à l'API disparaît. Le
formulaire, lui, ne change pas. Modifiez uniquement ces éléments :
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Catalogue } from '../../services/catalogue';
catalogue = inject(Catalogue);
inscriptions = inject(Inscriptions);
id = input.required<string>();
cours = computed(() => this.catalogue.trouver(Number(this.id())));
// confirmation, envoiEnCours et erreur restent des signals (TP7)
ngOnInit() {
// Pré-remplit le nom avec celui de l'utilisateur connecté
this.form.patchValue({ nom: this.session.nom() });
}
Supprimez l'ancien @Input() id ainsi que l'appel this.catalogue.trouver(...).subscribe(...) du
TP7. Dans envoyer(), la ligne const cours = this.cours(); est déjà correcte. Il reste à adapter
l'enveloppe du template :
@if (catalogue.chargement()) {
<p class="info">Chargement du cours...</p>
} @else if (cours(); as c) {
<!-- tout le contenu existant (titre, confirmation, formulaire) -->
} @else {
<p class="alerte-erreur">Ce cours est introuvable.</p>
}
ÉTAPE 5 · Ajouter recherche, filtre et tri avec computed()
C'est l'usage le plus parlant de computed : la liste affichée est déduite de quatre sources (les cours, la
recherche, la catégorie, le sens du tri). On ne la stocke jamais ; on la déclare. Dans liste-cours.ts,
ajoutez :
import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
imports: [RouterLink, FormsModule], // dans le décorateur
recherche = signal('');
categorie = signal(''); // chaîne vide = toutes
tri = signal<'asc' | 'desc'>('asc');
coursAffiches = computed(() => {
console.log('Recalcul de la liste');
const q = this.recherche().trim().toLowerCase();
const cat = this.categorie();
const liste = this.catalogue
.cours()
.filter((c) => c.titre.toLowerCase().includes(q))
.filter((c) => !cat || c.categorie === cat)
.sort((a, b) => a.titre.localeCompare(b.titre));
return this.tri() === 'desc' ? liste.reverse() : liste;
});
Dans liste-cours.html, ajoutez les contrôles au début du bloc @else et lisez coursAffiches() dans la
boucle. Les signals se lient directement à ngModel :
} @else {
<div class="controles">
<input [(ngModel)]="recherche" placeholder="Rechercher un cours...">
<select [(ngModel)]="categorie">
<option value="">Toutes les catégories</option>
@for (cat of catalogue.categories(); track cat) {
<option [value]="cat">{{ cat }}</option>
}
</select>
<select [(ngModel)]="tri">
<option value="asc">Titre A → Z</option>
<option value="desc">Titre Z → A</option>
</select>
</div>
<p class="info">{{ coursAffiches().length }} cours affichés sur {{
catalogue.cours().length }}</p>
<section class="liste-cours">
@for (c of coursAffiches(); track c.id) {
<!-- carte inchangée -->
} @empty {
<p>Aucun cours ne correspond à la recherche.</p>
}
</section>
}
Expérience : ouvrez la console (F12). Le message « Recalcul de la liste » apparaît quand vous tapez dans la
recherche, changez la catégorie ou le tri. Il n'apparaît pas quand vous cliquez sur une carte : un computed
mémorise son résultat et ne se recalcule que si l'un des signals qu'il lit a changé. Retirez ensuite le
console.log.
Si votre projet contient encore les pipes filtreCours et triCours du TP3, vous pouvez les supprimer : computed() les
remplace avec un calcul mémorisé et sans pipe à importer.
ÉTAPE 6 · Dériver des valeurs dans les inscriptions
Dans inscriptions.ts, ajoutez deux valeurs dérivées de la liste et simplifiez estInscrit() :
import { Injectable, computed, inject, signal } from '@angular/core';
readonly nombre = computed(() => this._liste().length);
private idsCours = computed(() => new Set(this._liste().map((i) => i.coursId)));
estInscrit(coursId: number): boolean {
return this.idsCours().has(coursId);
}
Dans app.html, le compteur du menu lit inscriptions.nombre() au lieu de
inscriptions.liste().length.
La page « Mes inscriptions » profite de la chaîne de computed : les détails dépendent des inscriptions et des
cours, et le total d'heures dépend des détails. Réécrivez mes-inscriptions.ts (le chargement de la liste
des cours et la méthode titre() du TP7 disparaissent) :
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Session } from '../../services/session';
import { Catalogue } from '../../services/catalogue';
import { Inscriptions } from '../../services/inscriptions';
export class MesInscriptions {
session = inject(Session);
private catalogue = inject(Catalogue);
inscriptions = inject(Inscriptions);
erreur = signal('');
niveaux = [
{ valeur: 'debutant', libelle: 'Débutant' },
{ valeur: 'intermediaire', libelle: 'Intermédiaire' },
{ valeur: 'avance', libelle: 'Avancé' },
];
details = computed(() =>
this.inscriptions.liste().map((i) => ({ ...i, cours:
this.catalogue.trouver(i.coursId) }))
);
totalHeures = computed(() =>
this.details().reduce((somme, d) => somme + (parseInt(d.cours?.duree ?? '0', 10)
|| 0), 0)
);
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
Dans mes-inscriptions.html, bouclez sur details() et ajoutez un résumé :
<h1>Mes inscriptions</h1>
<p>Bonjour {{ session.nom() }}</p>
@if (erreur()) {
<p class="alerte-erreur">{{ erreur() }}</p>
}
<p class="info">{{ inscriptions.nombre() }} inscription(s) · {{ totalHeures() }} h
de formation</p>
@for (d of details(); track d.id) {
<article class="carte-inscription">
<h2>{{ d.cours?.titre ?? 'Cours inconnu' }}</h2>
<p>Inscrit le {{ d.date | date:'dd/MM/yyyy' }}</p>
<label>Niveau :
<select #sel (change)="changerNiveau(d.id, sel.value)">
@for (n of niveaux; track n.valeur) {
<option [value]="n.valeur" [selected]="n.valeur === d.niveau">{{ n.libelle
}}</option>
}
</select>
</label>
<button (click)="annuler(d.id)">Annuler l'inscription</button>
</article>
} @empty {
<p>Aucune inscription pour le moment. <a routerLink="/cours">Parcourir le
catalogue</a></p>
}
Inscrivez-vous à deux cours puis annulez-en un : le compteur du menu, le résumé et la liste se mettent à jour
ensemble, sans qu'aucune de ces mises à jour ne soit écrite explicitement.
ÉTAPE 7 · Synchroniser les inscriptions avec la session grâce à effect()
Au TP7, Connexion appelait charger() et App appelait vider() : si quelqu'un oublie un de ces appels,
l'état devient faux. Un effect exprime la règle une fois pour toutes : « chaque fois que la session change,
resynchroniser les inscriptions ». Dans inscriptions.ts, ajoutez un constructeur et un signal d'erreur :
import { Injectable, computed, effect, inject, signal } from '@angular/core';
private _erreur = signal('');
readonly erreur = this._erreur.asReadonly();
constructor() {
effect(() => {
if (this.session.connecte()) {
this.charger().subscribe({
error: () => this._erreur.set('Impossible de charger vos inscriptions.'),
});
} else {
this._liste.set([]);
}
});
}
Dans charger(), remettez aussi l'erreur à zéro quand la réponse arrive : .pipe(tap((liste) => {
this._liste.set(liste); this._erreur.set(''); })). Supprimez ensuite la méthode vider(),
devenue inutile.
Simplifiez maintenant connexion.ts : plus d'appel à charger(), plus d'erreur locale, et des signals
partout :
import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Session } from '../../services/session';
export class Connexion {
private session = inject(Session);
private router = inject(Router);
retour = input(''); // reçoit ?retour=... de l'URL
nom = signal('');
seConnecter() {
this.session.connecter(this.nom());
this.router.navigateByUrl(this.retour() || '/mes-inscriptions');
}
}
Dans connexion.html, supprimez le bloc d'erreur ajouté au TP7 et adaptez les deux lignes qui lisent nom :
<input [(ngModel)]="nom" placeholder="Votre nom" id="nom" name="nom">
<button (click)="seConnecter()" [disabled]="!nom()">Se connecter</button>
Dans app.ts, deconnecter() ne contient plus que this.session.deconnecter(); suivi de la
navigation. Enfin, affichez l'éventuelle erreur de chargement en haut de mes-inscriptions.html :
@if (inscriptions.erreur()) {
<p class="alerte-erreur">{{ inscriptions.erreur() }}</p>
}
À retenir : computed pour dériver, effect pour agir
Un computed calcule une valeur à partir d'autres signals ; on ne doit pas y modifier d'état. Un effect
exécute une action (requête, sauvegarde, journal) quand des signals changent ; on ne s'en sert pas
pour fabriquer une valeur, car un computed le fait mieux. Si vous êtes tenté d'écrire dans un signal
depuis un effect pour en calculer un autre, c'est qu'il vous faut un computed.
ÉTAPE 8 · Mémoriser la session avec un second effect()
Après un rechargement de la page, l'utilisateur est déconnecté. Un effect va enregistrer la session dans
localStorage à chaque changement, et le service la restaurera au démarrage. Remplacez session.ts :
import { Injectable, effect, signal } from '@angular/core';
const CLE = 'session-catalogue';
@Injectable({ providedIn: 'root' })
export class Session {
connecte = signal(false);
nom = signal('');
constructor() {
this.restaurer();
// Sauvegarde automatique à chaque changement de la session
effect(() => {
const etat = { connecte: this.connecte(), nom: this.nom() };
try {
localStorage.setItem(CLE, JSON.stringify(etat));
} catch { /* stockage indisponible : on ignore */ }
});
}
private restaurer() {
try {
const brut = localStorage.getItem(CLE);
if (brut) {
const etat = JSON.parse(brut);
this.nom.set(etat.nom ?? '');
this.connecte.set(!!etat.connecte);
}
} catch { /* données illisibles : on ignore */ }
}
connecter(nom: string) {
this.nom.set(nom);
this.connecte.set(true);
}
deconnecter() {
this.nom.set('');
this.connecte.set(false);
}
}
Les deux effets coopèrent sans se connaître : après un rechargement, la session est restaurée, ce qui
déclenche l'effet des inscriptions, qui recharge la liste depuis l'API. Le guard authGuard fonctionne lui aussi
après un F5.
Le try/catch protège contre un navigateur qui interdit le stockage (navigation privée, par exemple) : l'application doit
continuer à fonctionner sans la sauvegarde.
ÉTAPE 9 · Tester le scénario complet
▪ Connectez-vous puis inscrivez-vous à un cours : compteur, résumé et liste se mettent à jour
▪ Rechargez la page (F5) : vous restez connecté, le menu affiche « Déconnexion (votre nom) » et vos
inscriptions reviennent
▪ Ouvrez l'onglet Application (F12), rubrique Local Storage : la clé session-catalogue contient l'état de la
session
▪ Déconnectez-vous : les inscriptions disparaissent de l'écran sans que rien ne les « vide » explicitement ;
la clé est mise à jour
▪ Dans le catalogue, cherchez « script », filtrez par catégorie, inversez le tri : la liste et le compteur
suivent
▪ Ouvrez /cours/2 directement dans la barre d'adresse : le chargement puis le détail s'affichent ;
/cours/99 affiche « Ce cours n'existe pas »
▪ Arrêtez l'API, rechargez, puis relancez-la et cliquez sur « Réessayer » : le catalogue apparaît
ÉTAPE 10 · Commit
ng build
git add .
git commit -m "TP8 : etat reactif avec signals (computed, effect, input, output)"
git push
Pour aller plus loin
▪ Remplacez le couple subscribe et signal.set par toSignal() (paquet @angular/core/rxjs-interop)
pour convertir directement un Observable en signal. Quels états perdez-vous (chargement, erreur) et
comment les retrouver ?
▪ Mémorisez la recherche et la catégorie dans sessionStorage avec un effet, et restaurez-les au retour
sur le catalogue.
▪ Installez l'extension Angular DevTools et observez le graphe des signals : repérez quels computed
dépendent de Catalogue.cours.
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP8, contenant une application dont l'état est
porté par des signals dans les services.
Critères de réussite
☐ L'état des cours est centralisé dans Catalogue et exposé en lecture seule ; plus aucune page n'appelle
l'API pour lister les cours
☐ @Input et @Output sont remplacés par input(), input.required() et output()
☐ Le détail d'un cours et la page d'inscription obtiennent leur cours par un computed()
☐ La liste se filtre, se trie et se restreint par catégorie via un computed() unique
☐ Le compteur du menu et le résumé de « Mes inscriptions » sont des valeurs dérivées
☐ Un effect() charge ou vide les inscriptions selon la session ; Connexion et App n'appellent plus
charger() ni vider()
☐ Un second effect() mémorise la session, qui survit à un rechargement de la page
☐ Vous savez expliquer quand utiliser computed et quand utiliser effect
☐ Le dépôt Git contient un commit dédié à ce TP