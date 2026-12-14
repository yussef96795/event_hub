SEMAINE 5 · FORMATION ANGULAR 22
TP 5 — Formulaire d'inscription à un cours
Cinquième atelier pratique : Reactive Forms, validateurs et messages d'erreur
DURÉE
3h
MODE
Individuel
LIVRABLE
Dépôt Git
Contexte et objectifs
Votre catalogue permet de parcourir les cours, mais pas encore de s'y inscrire. Dans ce TP, vous construisez
le formulaire d'inscription avec les formulaires réactifs (Reactive Forms) : le formulaire est décrit dans la
classe TypeScript, puis relié au template.
Vous allez utiliser FormGroup et FormControl, des validateurs intégrés, un validateur personnalisé, et
afficher des messages d'erreur clairs. La page sera accessible depuis le détail d'un cours, à l'adresse
/cours/:id/inscription, et réservée aux utilisateurs connectés grâce au guard du TP4.
Le formulaire comportera les champs suivants :
CHAMP CONTRÔLE RÈGLES DE VALIDATION
nom Texte Obligatoire, au moins deux mots (prénom et nom)
email Texte Obligatoire, format d'adresse e-mail valide
telephone Texte Facultatif, 8 chiffres s'il est renseigné
niveau Liste déroulante Obligatoire (Débutant, Intermédiaire, Avancé)
motivation Zone de texte Obligatoire, au moins 20 caractères
conditions Case à cocher Doit être cochée
Durée indicative : 3h, soit toute la séance. Testez régulièrement dans le navigateur : un formulaire se
construit par petites étapes.
Avant de commencer
▪ Avoir terminé le TP4 : routes, route /cours/:id, session et guard authGuard fonctionnels
▪ Avoir suivi la présentation de la séance (FormGroup, FormControl, validateurs, états du formulaire)
▪ Partir du même dépôt Git que les TP précédents
Les noms de classes suivent la convention du CLI (par exemple Inscription pour inscription.ts). Adaptez les imports si vos
noms diffèrent.
Étapes pas à pas
ÉTAPE 1 · Créer la page et sa route
ng generate component pages/inscription
Dans app.routes.ts, ajoutez la route de la page, protégée par le guard du TP4. Placez-la avant la route
joker ** :
import { Inscription } from './pages/inscription/inscription';
{
path: 'cours/:id/inscription',
component: Inscription,
canActivate: [authGuard],
title: 'Inscription',
},
Dans page-detail.html, ajoutez un lien d'inscription sous le détail du cours, à l'intérieur du bloc @if
(cours) :
@if (cours) {
<app-detail-cours [cours]="cours"></app-detail-cours>
<a [routerLink]="['/cours', cours.id, 'inscription']">S'inscrire à ce cours</a>
} @else {
<p>Ce cours n'existe pas.</p>
}
<a routerLink="/cours">← Retour au catalogue</a>
Vérification
Depuis le détail d'un cours, le lien « S'inscrire » doit vous mener à /cours/1/inscription (après
connexion). La page est encore vide : c'est normal.
ÉTAPE 2 · Définir le formulaire dans la classe
Dans inscription.ts, décrivez le formulaire : un FormGroup qui regroupe un FormControl par champ.
Le premier argument d'un FormControl est sa valeur initiale, le second la liste de ses validateurs.
import { Component, Input, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from
'@angular/forms';
import { RouterLink } from '@angular/router';
import { COURS, Cours } from '../../donnees/cours';
import { Session } from '../../services/session';
@Component({
selector: 'app-inscription',
imports: [ReactiveFormsModule, RouterLink],
templateUrl: './inscription.html',
styleUrl: './inscription.css',
})
export class Inscription implements OnInit {
private session = inject(Session);
@Input() id = ''; // reçoit le :id de l'URL
confirmation = '';
form = new FormGroup({
nom: new FormControl('', [Validators.required]),
email: new FormControl('', [Validators.required, Validators.email]),
telephone: new FormControl('', [Validators.pattern(/^[0-9]{8}$/)]),
niveau: new FormControl('', [Validators.required]),
motivation: new FormControl('', [Validators.required,
Validators.minLength(20)]),
conditions: new FormControl(false, [Validators.requiredTrue]),
});
get cours(): Cours | undefined {
return COURS.find(c => c.id === Number(this.id));
}
ngOnInit() {
// Pré-remplit le nom avec celui de l'utilisateur connecté
this.form.patchValue({ nom: this.session.nom() });
}
}
Pour alléger le template, ajoutez aussi un accesseur par champ à la fin de la classe (ils serviront à lire l'état
de chaque contrôle) :
get nom() { return this.form.controls.nom; }
get email() { return this.form.controls.email; }
get telephone() { return this.form.controls.telephone; }
get niveau() { return this.form.controls.niveau; }
get motivation() { return this.form.controls.motivation; }
get conditions() { return this.form.controls.conditions; }
Validators.pattern ne s'applique pas à un champ vide : c'est pourquoi le téléphone reste facultatif. Pour le rendre
obligatoire, il suffirait d'ajouter Validators.required.
ÉTAPE 3 · Écrire le template du formulaire
Dans inscription.html, reliez la balise <form> au FormGroup avec [formGroup], et chaque champ à
son contrôle avec formControlName :
@if (cours) {
<h1>Inscription : {{ cours.titre }}</h1>
@if (confirmation) {
<p class="succes">{{ confirmation }}</p>
}
<form [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
<div class="champ">
<label for="nom">Nom complet</label>
<input id="nom" formControlName="nom">
</div>
<div class="champ">
<label for="email">Adresse e-mail</label>
<input id="email" type="email" formControlName="email">
</div>
<div class="champ">
<label for="telephone">Téléphone (facultatif)</label>
<input id="telephone" formControlName="telephone">
</div>
<div class="champ">
<label for="niveau">Votre niveau</label>
<select id="niveau" formControlName="niveau">
<option value="">-- Choisir --</option>
<option value="debutant">Débutant</option>
<option value="intermediaire">Intermédiaire</option>
<option value="avance">Avancé</option>
</select>
</div>
<div class="champ">
<label for="motivation">Pourquoi ce cours ?</label>
<textarea id="motivation" rows="4" formControlName="motivation"></textarea>
</div>
<div class="champ">
<label><input type="checkbox" formControlName="conditions"> J'accepte les
conditions d'inscription</label>
</div>
<button type="submit">Valider mon inscription</button>
</form>
} @else {
<p>Ce cours n'existe pas.</p>
}
<a routerLink="/cours">← Retour au catalogue</a>
L'attribut novalidate désactive les bulles de validation du navigateur : ce sont nos propres messages qui
s'afficheront.
Piège fréquent
Sans l'import de ReactiveFormsModule, Angular affiche l'erreur « Can't bind to 'formGroup' since it
isn't a known property of 'form' ». Vérifiez le tableau imports du composant.
Testez maintenant : le formulaire s'affiche, vous pouvez saisir dans les champs, et le champ « Nom complet » est pré-
rempli avec votre nom de connexion.
ÉTAPE 4 · Afficher les messages d'erreur
Un contrôle expose son état : invalid (une règle n'est pas respectée), touched (l'utilisateur a quitté le
champ) et errors (le détail des règles en échec). On n'affiche une erreur que lorsque le champ est invalide
et touché, pour ne pas accueillir l'utilisateur avec des messages rouges.
Ajoutez ce bloc juste après l'<input> du champ nom :
@if (nom.invalid && nom.touched) {
<p class="erreur">
@if (nom.errors?.['required']) { Le nom est obligatoire. }
</p>
}
Faites de même pour les autres champs, en adaptant les messages :
<!-- après l'input email -->
@if (email.invalid && email.touched) {
<p class="erreur">
@if (email.errors?.['required']) { L'adresse e-mail est obligatoire. }
@else if (email.errors?.['email']) { Format d'adresse invalide. }
</p>
}
<!-- après l'input telephone -->
@if (telephone.invalid && telephone.touched) {
<p class="erreur">Le numéro doit contenir exactement 8 chiffres.</p>
}
<!-- après le select niveau -->
@if (niveau.invalid && niveau.touched) {
<p class="erreur">Choisissez votre niveau.</p>
}
<!-- après le textarea motivation -->
@if (motivation.invalid && motivation.touched) {
<p class="erreur">
@if (motivation.errors?.['required']) { La motivation est obligatoire. }
@else if (motivation.errors?.['minlength']) {
Au moins 20 caractères (encore {{ 20 - (motivation.value?.length ?? 0) }}).
}
</p>
}
<!-- après la case conditions -->
@if (conditions.invalid && conditions.touched) {
<p class="erreur">Vous devez accepter les conditions.</p>
}
La syntaxe errors?.['required'] lit la clé de l'erreur ; le point d'interrogation évite une erreur quand le
contrôle est valide (errors vaut alors null).
ÉTAPE 5 · Mettre en forme le formulaire
Angular ajoute automatiquement des classes CSS sur chaque champ (ng-invalid, ng-touched, ng-
valid...). Servez-vous-en dans inscription.css :
.champ { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; max-
width: 480px; }
.champ label { font-weight: 700; color: #1b1b2f; }
.champ input, .champ select, .champ textarea {
padding: 8px 10px; border: 1px solid #dadae3; border-radius: 6px; font: inherit;
}
.champ input.ng-invalid.ng-touched,
.champ select.ng-invalid.ng-touched,
.champ textarea.ng-invalid.ng-touched { border-color: #dd0031; }
.champ input.ng-valid.ng-touched,
.champ textarea.ng-valid.ng-touched { border-color: #1f8a5b; }
.erreur { color: #c3002f; font-size: 0.85rem; margin: 0; }
.succes { background: #e8f6ee; border-left: 4px solid #1f8a5b; padding: 12px 16px;
max-width: 480px; }
button[type='submit'] {
background: #dd0031; color: #fff; border: 0; border-radius: 6px;
padding: 10px 20px; font-weight: 700; cursor: pointer;
}
ÉTAPE 6 · Écrire un validateur personnalisé
Un validateur est une fonction qui reçoit le contrôle et renvoie null (valide) ou un objet décrivant l'erreur.
Créez le fichier src/app/validators/nom-complet.ts :
import { AbstractControl, ValidationErrors } from '@angular/forms';
export function nomComplet(control: AbstractControl): ValidationErrors | null {
const mots = (control.value ?? '').trim().split(/\s+/).filter(Boolean);
return mots.length >= 2 ? null : { nomComplet: true };
}
Dans inscription.ts, importez-le et ajoutez-le aux validateurs du champ nom :
import { nomComplet } from '../../validators/nom-complet';
nom: new FormControl('', [Validators.required, nomComplet]),
Complétez enfin le message d'erreur du nom dans le template :
@if (nom.errors?.['required']) { Le nom est obligatoire. }
@else if (nom.errors?.['nomComplet']) { Indiquez votre prénom et votre nom. }
ÉTAPE 7 · Soumettre le formulaire
Le template appelle déjà envoyer() à la soumission ((ngSubmit)). Ajoutez la méthode dans
inscription.ts :
envoyer() {
if (this.form.invalid) {
this.form.markAllAsTouched(); // fait apparaître toutes les erreurs
return;
}
const { nom, email } = this.form.value;
this.confirmation =
`Merci ${nom} ! Votre inscription à « ${this.cours?.titre} » est enregistrée. `
+
`Un message de confirmation sera envoyé à ${email}.`;
console.log('Inscription :', this.form.value);
this.form.reset();
}
Si le formulaire est invalide, markAllAsTouched() marque tous les champs comme touchés : les messages
d'erreur apparaissent même pour les champs que l'utilisateur n'a pas visités. Sinon, on affiche la
confirmation et on vide le formulaire. Les inscriptions seront réellement enregistrées plus tard, avec les
services (semaine 6) puis l'API (semaine 7).
ÉTAPE 8 · Tester le formulaire
ng serve --open
Déroulez ce scénario :
▪ Cliquez sur « Valider » avec un formulaire vide : tous les messages d'erreur apparaissent
▪ Saisissez un seul mot dans le nom, une adresse sans @, un téléphone de 5 chiffres : chaque message
correspond à la règle enfreinte
▪ Tapez moins de 20 caractères dans la motivation : le message indique le nombre de caractères restants
▪ Remplissez tout correctement : le message de confirmation s'affiche et le formulaire est vidé
▪ Ouvrez la console du navigateur (F12) : l'objet des valeurs saisies y est affiché
▪ Déconnectez-vous puis ouvrez /cours/1/inscription : le guard vous renvoie à la connexion
ÉTAPE 9 · Commit
git add .
git commit -m "TP5 : formulaire d'inscription reactif avec validation"
git push
Pour aller plus loin
▪ Remplacez la création des FormControl par le service FormBuilder (injecté avec
inject(FormBuilder)) et sa méthode group(), plus concise.
▪ Désactivez le bouton tant que le formulaire est invalide avec [disabled]="form.invalid" et
comparez l'expérience avec la solution markAllAsTouched().
▪ Affichez un compteur de caractères sous la motivation en vous abonnant à
motivation.valueChanges.
Livrable et critères de réussite
Livrable
Lien du dépôt Git mis à jour, avec un commit dédié au TP5, contenant un formulaire d'inscription
réactif et validé.
Critères de réussite
☐ Le formulaire est défini dans la classe avec un FormGroup et six FormControl
☐ Chaque champ est relié à son contrôle avec formControlName, et ReactiveFormsModule est importé
☐ Les validateurs intégrés (required, email, minLength, pattern, requiredTrue) sont en place
☐ Les messages d'erreur s'affichent uniquement pour un champ invalide et touché
☐ Le validateur personnalisé nomComplet refuse un nom d'un seul mot
☐ Un formulaire invalide ne passe pas : tous les messages apparaissent à la soumission
☐ Un formulaire valide affiche la confirmation et se vide
☐ La route /cours/:id/inscription est protégée par authGuard
☐ Le dépôt Git contient un commit dédié à ce TP