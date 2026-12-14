D é v e l o p p e m e n t c ô t é c l i e n t · A N G U L A R 2 2 · É V A L U A T I O N P R A T I Q U E
Cahier des charges
Mini-projet « EventHub »
Plateforme de gestion et de réservation des événements des clubs étudiants
Deadline
28/12/2026
MODE
Individuel
LIVRABLES
Git + démo
NOTE
/ 20
Rubrique Détail
Public Étudiants de 2e année DSI
Prérequis TPs réalisés dans le cadre du module « Framework côté client »
Version d'Angular Angular 22 (CLI 22.x), composants standalone
Travail attendu Réalisation en autonomie d'une application complète
Évaluation Code (dépôt Git) + démonstration et questions individuelles (soutenance de 15 min
par étudiant)
Année universitaire 2026 – 2027
Sommaire
1. Contexte et objectifs
2. Présentation fonctionnelle
3. Modèle de données
4. Exigences fonctionnelles
5. Exigences techniques
6. Planning et livrables
7. Grille d'évaluation
8. Préparation de la soutenance
9. Règles et conseils
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 2
1. Contexte et objectifs
1.1 Contexte
Les clubs de l'établissement (robotique, entrepreneuriat, sport, informatique…) organisent chaque semestre
des ateliers, conférences, compétitions et sorties. Les inscriptions se font aujourd'hui par formulaires papier
ou groupes de messagerie, ce qui rend difficile le suivi des places disponibles.
L'objectif est de réaliser EventHub, une application web monopage (SPA) développée avec Angular 22, qui
permet de consulter les événements, de réserver des places et, pour les organisateurs, de publier de
nouveaux événements.
1.2 Objectifs pédagogiques
Ce mini-projet sert d'évaluation pratique. Contrairement aux TP, aucun code n'est fourni : vous devez
transposer seuls, sur un nouveau domaine métier, les notions vues en cours. Il permet de vérifier que vous
savez :
▪ concevoir une application découpée en composants standalone réutilisables ;
▪ faire communiquer des composants (data binding, entrées et sorties) ;
▪ piloter l'affichage avec la nouvelle syntaxe de contrôle de flux et des pipes ;
▪ structurer la navigation avec le Router (paramètres, lazy loading, guard) ;
▪ construire et valider des formulaires réactifs, y compris avec un validateur personnalisé ;
▪ séparer l'affichage de la logique métier grâce aux services et à l'injection de dépendances ;
▪ expliquer et justifier vos choix techniques à l'oral.
2. Présentation fonctionnelle
2.1 Acteurs
Acteur Description Ce qu'il peut faire
Visiteur Utilisateur non connecté Consulter, filtrer et trier la liste des événements ; voir
le détail d'un événement
Étudiant Utilisateur connecté avec le rôle «
etudiant »
Tout ce que fait le visiteur + réserver des places,
consulter et annuler ses réservations
Organisateur Utilisateur connecté avec le rôle «
organisateur »
Tout ce que fait l'étudiant + créer un nouvel
événement
L'authentification est simulée côté client (aucun serveur) : un service garde l'utilisateur connecté en
mémoire. Deux comptes de démonstration doivent exister :
Identifiant Mot de passe Rôle
etudiant@iset.tn etudiant123 etudiant
club@iset.tn club123 organisateur
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 3
À noter — ce mécanisme sert uniquement à pratiquer les guards et le partage d'état. Il ne constitue pas
une sécurité réelle : vous devez savoir l'expliquer en soutenance.
2.2 Écrans de l'application
Route Écran Accès Chargement
/ Redirection vers /evenements Tous —
/evenements Liste des événements (filtres, tri) Tous Direct
/evenements/:id Détail d'un événement Tous Lazy (loadComponent)
/evenements/:id/reserver Formulaire de réservation Connecté Lazy + guard
/mes-reservations Liste de mes réservations Connecté Lazy + guard
/organisateur/nouveau Création d'un événement Organisateur Lazy + guard de rôle
/connexion Formulaire de connexion Tous Lazy
** Page « introuvable » Tous Lazy
3. Modèle de données
Les données sont stockées en mémoire. Placez les interfaces dans un dossier src/app/modeles/ et le jeu de
données initial dans src/app/donnees/evenements.ts. Vous pouvez ajouter des propriétés, mais pas en
retirer.
export type Categorie = 'atelier' | 'conference' | 'competition' | 'sortie';
export interface Evenement {
id: number;
titre: string;
description: string;
categorie: Categorie;
club: string; // ex. 'Club Robotique'
date: Date; // date et heure de début
lieu: string;
capacite: number; // nombre total de places
placesReservees: number;
gratuit: boolean;
}
export interface Reservation {
id: number;
evenementId: number;
email: string; // utilisateur connecté
nbPlaces: number; // 1 à 4
telephone: string;
dateReservation: Date;
}
export interface Utilisateur {
email: string;
nom: string;
role: 'etudiant' | 'organisateur';
}
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 4
Jeu de données initial : au moins 8 événements, couvrant les 4 catégories, dont au moins un événement
complet (placesReservees === capacite), un avec une seule place restante et un événement déjà passé.
4. Exigences fonctionnelles
Chaque exigence porte un identifiant (EF-xx) que vous citerez dans vos messages de commit et dans le
README. Les exigences obligatoires conditionnent la note ; les exigences bonus permettent de dépasser la
note de base, dans la limite de 20.
EF-01 Structure générale de l'application [Obligatoire]
L'application possède un en-tête, une zone centrale <router-outlet> et un pied de page, chacun étant un
composant standalone distinct.
▪ L'en-tête affiche le nom de l'application, les liens de navigation (avec routerLinkActive) et l'état de
connexion (nom de l'utilisateur + bouton Déconnexion, ou lien Connexion).
▪ Le lien « Nouvel événement » n'apparaît que pour un organisateur ; le lien « Mes réservations » affiche
un compteur du nombre de réservations.
▪ Le pied de page est chargé de façon différée avec @defer (on viewport).
EF-02 Liste des événements [Obligatoire]
La page /evenements affiche les événements sous forme de cartes. Chaque carte est un composant enfant
carte-evenement qui reçoit l'événement en entrée.
▪ Liste parcourue avec @for et une expression track pertinente ; message « Aucun événement ne
correspond à votre recherche » via @empty.
▪ Chaque carte affiche titre, club, date formatée avec DatePipe (ex. « sam. 15 nov. 2026, 14:00 »), lieu,
et « Gratuit » ou « Payant ».
▪ Badge de catégorie avec une couleur propre à chaque catégorie, choisie avec @switch.
▪ Un bouton « Ajouter aux favoris » de la carte émet un événement vers le parent (output()) ; le parent
affiche le nombre de favoris en haut de la liste.
▪ Un événement passé est grisé et porte la mention « Terminé » (property ou class binding).
EF-03 Recherche, filtres et tri [Obligatoire]
Au-dessus de la liste, l'utilisateur peut combiner :
▪ une recherche texte sur le titre et le club (insensible à la casse), en two-way binding ;
▪ un filtre par catégorie (liste déroulante, avec une option « Toutes ») ;
▪ un tri par date (croissante/décroissante) ou par places restantes.
▪ Le filtrage et le tri sont réalisés par au moins deux pipes personnalisés (ex. filtreEvenements,
triEvenements), purs et sans modifier le tableau d'origine.
▪ Un troisième pipe etatPlaces transforme le nombre de places restantes en message : « Complet », «
Dernière place ! », « Plus que N places » (sous un seuil paramétrable, 5 par défaut) ou « N places
disponibles ».
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 5
EF-04 Détail d'un événement [Obligatoire]
Un clic sur une carte mène à /evenements/:id. L'identifiant est récupéré par liaison des paramètres de
route aux entrées du composant (withComponentInputBinding()).
▪ La page affiche toutes les informations, une barre de remplissage (places réservées / capacité) et le
message du pipe etatPlaces.
▪ Un bouton « Réserver » mène au formulaire de réservation ; il est masqué si l'événement est complet
ou terminé, et remplacé par « Vous êtes déjà inscrit » si l'utilisateur a déjà réservé.
▪ Si l'identifiant n'existe pas, un message « Événement introuvable » s'affiche avec un lien de retour à la
liste.
EF-05 Connexion et protection des routes [Obligatoire]
Un service Session conserve l'utilisateur connecté dans un signal et expose des méthodes connecter(),
deconnecter() ainsi qu'un état « connecté » et le rôle.
▪ Le formulaire de connexion est un formulaire réactif (e-mail obligatoire et valide, mot de passe
obligatoire) ; un message d'erreur s'affiche si les identifiants sont incorrects.
▪ Un guard fonctionnel authGuard (CanActivateFn) redirige un visiteur vers /connexion?retour=… ;
après connexion, l'utilisateur revient sur la page demandée.
▪ Un second guard organisateurGuard refuse l'accès à /organisateur/nouveau à un étudiant et le
renvoie vers la liste.
EF-06 Réservation de places [Obligatoire]
La page /evenements/:id/reserver propose un formulaire réactif (FormGroup / FormControl) avec les
champs suivants :
▪ Nom complet — prérempli avec le nom de l'utilisateur connecté, obligatoire, au moins deux mots ;
▪ Téléphone — obligatoire, 8 chiffres (validateur pattern) ;
▪ Nombre de places — obligatoire, entre 1 et 4, et jamais supérieur aux places restantes ;
▪ Acceptation du règlement du club — case à cocher obligatoire (requiredTrue).
▪ Le contrôle « nombre de places ≤ places restantes » est un validateur personnalisé (fonction
ValidatorFn) recevant le nombre de places restantes en paramètre.
▪ Les messages d'erreur ne s'affichent que pour un champ invalide et touché ; à la soumission d'un
formulaire invalide, tous les messages apparaissent (markAllAsTouched()).
▪ Une réservation valide met à jour les places réservées de l'événement, affiche une confirmation et
propose d'aller à « Mes réservations ».
EF-07 Mes réservations [Obligatoire]
La page /mes-reservations liste les réservations de l'utilisateur connecté uniquement.
▪ Chaque ligne affiche le titre de l'événement, sa date, le nombre de places et la date de réservation.
▪ Un bouton « Annuler » supprime la réservation et libère les places correspondantes dans l'événement.
▪ Le compteur de l'en-tête (EF-01) se met à jour immédiatement, sans communication directe entre
composants.
▪ Un message adapté s'affiche si la liste est vide.
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 6
EF-08 Création d'un événement (organisateur) [Obligatoire]
La page /organisateur/nouveau permet à un organisateur de publier un événement via un formulaire
réactif.
▪ Titre (obligatoire, 5 à 60 caractères), description (obligatoire, 20 caractères minimum), catégorie (liste),
club, lieu, date et heure, capacité (nombre entier, minimum 5), gratuit (case à cocher).
▪ Un validateur personnalisé dateFuture refuse une date passée.
▪ Le bouton « Publier » est désactivé tant que le formulaire est invalide ; après publication, l'utilisateur
est redirigé vers le détail du nouvel événement (navigation programmatique avec Router).
▪ Le nouvel événement apparaît immédiatement dans la liste.
EF-09 Page introuvable [Obligatoire]
Toute URL inconnue affiche une page « 404 – Page introuvable », déclarée par une route joker ** placée en
dernier.
EF-10 Fonctionnalités bonus [Bonus]
Au choix, chacune valorisée dans la grille d'évaluation (section 8) :
▪ persistance des réservations et des événements créés dans localStorage (encapsulée dans les
services) ;
▪ modification et suppression d'un événement par l'organisateur (même composant de formulaire
réutilisé en création et en édition) ;
▪ tableau de bord organisateur avec statistiques calculées par computed() (taux de remplissage moyen,
événement le plus demandé…) ;
▪ bloc « Événements recommandés » sur la page détail, chargé avec @defer et ses blocs @placeholder /
@loading ;
▪ interface responsive soignée (mobile et ordinateur).
5. Exigences techniques
5.1 Contraintes obligatoires
Code Contrainte
ET-01 Projet créé avec Angular CLI 22 ; uniquement des composants standalone (aucun NgModule).
ET-02 Convention de nommage d'Angular 22 : fichiers sans suffixe (carte-evenement.ts, carte-
evenement.html, carte-evenement.css).
ET-03 Nouvelle syntaxe de contrôle de flux uniquement (@if, @for, @switch, @defer) : *ngIf, *ngFor et
ngSwitch sont interdits.
ET-04 Injection de dépendances avec inject() ; aucun service instancié avec new.
ET-05 Aucun composant n'importe directement le tableau de données : tout passe par les services
Evenements, Reservations et Session.
ET-06 État partagé (utilisateur, réservations, événements) conservé dans des signals, exposés en lecture
seule (asReadonly()).
ET-07 Mises à jour immuables des tableaux (spread, filter, map) : pas de push/splice sur l'état partagé.
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 7
Code Contrainte
ET-08 Formulaires réactifs uniquement (ReactiveFormsModule) ; pas de ngModel dans les formulaires de
saisie (autorisé pour la barre de recherche).
ET-09 Routes déclarées dans app.routes.ts ; toutes les pages sauf la liste sont chargées en lazy loading
(loadComponent).
ET-10 Pas d'appel HTTP ni de librairie UI externe : le CSS est écrit à la main (librairie d'icônes autorisée).
ET-11 Le projet compile sans erreur avec ng build ; aucune erreur dans la console du navigateur.
5.2 Architecture suggérée
L'arborescence suivante est indicative ; vous pouvez l'adapter si vous justifiez vos choix.
src/app/
├── app.ts | app.html | app.routes.ts | app.config.ts
├── modeles/ evenement.ts, reservation.ts, utilisateur.ts
├── donnees/ evenements.ts (jeu de données initial)
├── services/ evenements.ts, reservations.ts, session.ts
├── guards/ auth-guard.ts, organisateur-guard.ts
├── validateurs/ nom-complet.ts, places-disponibles.ts, date-future.ts
├── pipes/ filtre-evenements.ts, tri-evenements.ts, etat-places.ts
├── composants/ en-tete/, pied-page/, carte-evenement/, badge-categorie/
└── pages/ liste/, detail/, reservation/, mes-reservations/,
nouvel-evenement/, connexion/, introuvable/
5.3 Gestion de version
▪ Un dépôt Git par étudiant (GitHub ou GitLab), partagé avec l'enseignant dès le premier jour.
▪ Commits réguliers et explicites, au moins un par exigence, citant son identifiant (ex. « EF-03 : pipes de
filtre et de tri »).
6. Planning et livrables
6.1 Jalons
Jalon Échéance Contenu attendu sur le dépôt
J0 — Lancement Semaine du
09/11/2026
dépôt créé et partagé, projet initialisé, modèles et données en
place
Jn — Points de suivi
Chaque séance de TP
à partir de la semaine
du 09/11/1026
Suivi de l’avancement de la semaine.
Réponse aux questions et encadrement
Jf — Soutenance finale
Semaine du
28/12/2026 (dates
exactes à fixer
ultérieurement)
La version finale doit être déposée sur Github avant le 28/12
Le jour de la démonstration : présentation + questions
individuelles (15 min par étudiant)
À noter — les dates précises sont communiquées en séance de cours. Le points de suivi ne sont pas
notés mais un dépôt vide à cette date sera signalé.
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 8
6.2 Livrables
▪ Code source sur le dépôt Git, avec un tag v1.0 sur le commit remis. Tout commit postérieur à
l'échéance est ignoré.
▪ README.md : commandes de lancement, comptes de démonstration, liste des exigences réalisées (EF-
xx) avec leur état, bonus choisis, difficultés rencontrées.
▪ Captures d'écran des principaux écrans dans un dossier docs/ (liste, détail, réservation, création).
▪ Soutenance : démonstration de 5 min suivie de 10 min de questions et d'une petite modification de
code en direct.
7. Grille d'évaluation
Critère Ce qui est évalué Points
Composants et binding Découpage pertinent, input()/output() corrects, carte réutilisable (EF-
01, EF-02) 2
Contrôle de flux et pipes @for/track/@empty, @switch, @defer ; 3 pipes personnalisés purs et
paramétrés (EF-03) 3
Routing et guards Routes paramétrées, lazy loading, deux guards, retour après connexion,
404 (EF-04, EF-05, EF-09) 3
Formulaires réactifs Validateurs intégrés et 2 personnalisés, affichage des erreurs,
ergonomie (EF-06, EF-08) 3
Services et état Logique dans les services, inject(), signals en lecture seule, mises à jour
immuables (EF-07, ET-04 à ET-07) 3
Qualité et Git Respect des contraintes ET, lisibilité, absence d'erreurs, historique de
commits, README 2
Soutenance Clarté de la démo, justesse des réponses, modification en direct réussie 2
Bonus (EF-10) 1 point par bonus abouti, total plafonné à 20 +2 max
N. B. : Un étudiant incapable d'expliquer une partie du code qu'il présente sera noté sur 5.
Pénalités : projet qui ne compile pas (−4), usage de *ngIf/*ngFor ou de NgModule (−1 par type d'infraction),
retard de remise (−3 par jour).
8. Préparation de la soutenance
Exemples de questions qui pourront vous être posées :
▪ Pourquoi utiliser track dans un @for ? Que se passe-t-il avec une mauvaise expression de suivi ?
▪ Qu'est-ce qu'un pipe pur ? Pourquoi votre pipe de filtre ne doit-il pas modifier le tableau reçu ?
▪ Comment l'identifiant de l'URL arrive-t-il dans votre composant de détail ?
▪ Votre guard protège-t-il réellement les données ? Que manquerait-il dans une vraie application ?
▪ Comment votre validateur personnalisé connaît-il le nombre de places restantes ?
▪ Pourquoi le compteur de l'en-tête se met-il à jour quand on annule une réservation sur une autre page
?
Mini-projet EventHub · Cahier des charges
Développement côté client - Angular 22 — ISET Radès · Page 9
▪ Que se passerait-il si le service Reservations était déclaré dans les providers d'un composant ?
Exemples de modifications en direct : ajouter une catégorie « formation », changer le seuil du pipe
etatPlaces, limiter la réservation à 2 places, ajouter un champ obligatoire au formulaire de création.
9. Règles et conseils
▪ Le travail doit se faire individuellement. Tout code réalisé doit obligatoirement être maîrisé dans les
moindres détails.
▪ Les outils d'aide (documentation, assistants de code) sont autorisés, mais chaque ligne remise doit être
comprise et explicable en soutenance.
▪ Commencez par le modèle, les services et la liste : les autres écrans en dépendent.
▪ Testez régulièrement avec les deux comptes de démonstration et avec une URL saisie à la main.
▪ En cas de blocage, documentez le problème dans le README : une limite expliquée vaut mieux qu'un
bug caché.
Liste de contrôle avant remise
☐ ng build réussit sans erreur et la console du navigateur est vide
☐ Les 8 événements initiaux couvrent les 4 catégories, dont un complet, un avec une place, un terminé
☐ Visiteur, étudiant et organisateur obtiennent chacun les accès prévus
☐ Une URL protégée saisie à la main redirige vers la connexion puis revient à la bonne page
☐ Les 3 pipes et les validateurs nomComplet, placesDisponibles et dateFuture sont en place
☐ Aucun *ngIf, *ngFor, NgModule ni new Service() dans le code
☐ README complet, captures dans docs/, tag v1.0 poussé