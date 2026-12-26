# Spec — Le socle

**Créée le** : 2026-12-22 · **Statut** : brouillon, à valider par Antoine · **Plan** : `plan.md`

Antoine ouvre l'app sur son téléphone, se connecte, et arrive sur un écran « Sources » vide. Derrière, tout ce que les règles du kit supposent existe et se vérifie.

## Objectif
Avoir une app en ligne, fermée et testée, sur laquelle la première tranche de la boucle (`repo-to-proposal`) peut se construire.

## Hors périmètre
- Ajouter une source, lire un repo, et toutes les tables autres que `account`.
- La clé et les routes de la tâche Claude (tranche 2), le module YouTube, l'import de l'artifact.
- Une page d'inscription, un second compte, la connexion par Google ou GitHub.

## Critères d'acceptation

### Se connecter
- [ ] **A1.** Sans session, toute page renvoie vers la connexion. Après connexion, Antoine arrive sur « Sources ».
- [ ] **A2.** Un mauvais e-mail et un mauvais mot de passe donnent le même message. La saisie de l'e-mail est conservée.
- [ ] **A3.** Aucune inscription n'est possible, ni par un écran, ni par un appel direct à l'API.
- [ ] **A4.** Une session valide dont l'adresse n'est pas celle admise est refusée côté serveur, et ne crée aucun compte.
- [ ] **A5.** « Mot de passe oublié » envoie un code par e-mail et permet d'en choisir un nouveau. La réponse est la même si l'adresse est inconnue.
- [ ] **A6.** Se déconnecter ramène à la connexion, et le retour arrière ne montre plus de contenu.
- [ ] **A7.** La première connexion valide crée la ligne `account`. Les suivantes, même simultanées, n'en créent pas d'autre.

### Écran d'accueil
- [ ] **B1.** « Sources » affiche l'état vide de la charte et la barre à deux entrées, Sources et Skills. « Skills » a aussi son état vide.
- [ ] **B2.** Couleurs, polices, rayons et espacements viennent de `DESIGN.md`, déclarés une seule fois. À 390 px, rien ne déborde.

### Garde-fous
- [ ] **C1.** Importer le client de la base hors de `src/db/` fait échouer `pnpm lint`.
- [ ] **C2.** Un test lit le catalogue Postgres. Il échoue si une table métier n'a pas `account_id NOT NULL`, ou si une clé étrangère entre tables métier ne l'inclut pas. Il est lui-même prouvé sur deux tables fautives.
- [ ] **C3.** L'app se connecte avec un rôle qui ne peut ni créer, ni modifier, ni supprimer une table. Un test le prouve.
- [ ] **C4.** Les tests refusent de démarrer sans adresse de base, ou si la base n'est pas marquée comme base de test.
- [ ] **C5.** Une variable d'environnement absente arrête l'app avec son nom, sans jamais afficher sa valeur.

### En ligne
- [ ] **D1.** La production utilise la branche Neon `production`, les previews la branche `test`.
- [ ] **D2.** Chaque PR lance lint, typage et tests sans base. Une PR rouge se voit.
- [ ] **D3.** La production répond en HTTPS sur `loop.nexxia.pro` (ADR-007), et la connexion y fonctionne.

## Scénarios utilisateur (joués par /qa)
Tous sur la branche de test, à 390 px.

1. **Connexion.** Antoine ouvre `/skills` sans session, arrive à la connexion, se connecte, voit un écran vide avec la barre.
2. **Refus.** Mauvais mot de passe, puis adresse inconnue : même message.
3. **Intrus.** Un second utilisateur, créé dans Neon sur la branche de test, se connecte : accès refusé, aucune ligne `account` en plus.
   - L'app arrête l'intrus avant tout appel à Neon : il n'a jamais de session. Pour jouer aussi le refus côté serveur, se connecter avec l'adresse admise, relancer l'app avec `ALLOWED_EMAIL=autre@exemple.test pnpm dev`, recharger `/` : retour à la connexion, aucune ligne `account` en plus. Relancer ensuite sans la variable.
4. **Mot de passe oublié.** Code reçu, nouveau mot de passe, connexion.
5. **Déconnexion.** Retour arrière après déconnexion : aucun contenu.

## Données et sécurité
- Table touchée : `account` (`id`, `auth_user_id` unique, `email`, `created_at`), selon [data-model.md](../../data-model.md).
- Isolation : une fonction `requireAccount()` lit la session, vérifie l'adresse admise et rend le compte. Toute fonction de `src/db/` reçoit ce compte.
- Accès : session d'Antoine partout, sauf la connexion et le mot de passe oublié. `/api/auth` n'est pas exposé et répond 404 : les écrans passent par des actions serveur.
- Cache de session : 60 secondes. Une session d'un autre appareil peut rester acceptée jusqu'à 60 s après une fermeture de sessions.
- Variables, posées à la main dans Vercel : `DATABASE_URL` (rôle limité), `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `ALLOWED_EMAIL`. Le rôle propriétaire n'y est jamais (ADR-005).
- Argent / paiement concerné : non.

## UI
- Écrans : connexion, mot de passe oublié, Sources vide, Skills vide. Aucune maquette : la charte suffit, aperçu à valider pendant la tâche.
- Contraintes DESIGN.md : fond uni, un seul bouton crème par écran, aucun pêche (rien n'est à greffer).

### Connexion (`/auth/sign-in`)
- Question : comment j'entre ? Réponse : deux champs. Action : « Se connecter ».
- Dans l'ordre : titre « Connexion », « Adresse e-mail », « Mot de passe », « Se connecter », lien « Mot de passe oublié ».
- Aucune inscription, aucun autre fournisseur.

| État | Texte |
| --- | --- |
| Envoi | Bouton « Connexion en cours », désactivé |
| Adresse ou mot de passe refusé, adresse non admise comprise | « Adresse ou mot de passe incorrect. Réessaie, ou choisis un nouveau mot de passe. » |
| Champ manquant ou adresse mal formée | Sous le champ : « Écris ton adresse e-mail. » ou « Écris ton mot de passe. » |
| Trop d'essais | « Trop d'essais. Attends quelques minutes avant de réessayer. » |
| Service de connexion injoignable ou en erreur, à l'envoi et à l'arrivée après une session devenue invérifiable | « Le service de connexion est indisponible. Réessaie dans quelques minutes. » Jamais le message de mot de passe incorrect. |
| Mot de passe saisi | Bouton « Afficher » (puis « Masquer »), icône et mot, sous le champ |
| Après un nouveau mot de passe | « Mot de passe changé. Connecte-toi. » |

### Mot de passe oublié (`/auth/reset-password`)
- Question : comment je choisis un nouveau mot de passe ? Réponse : un code reçu par e-mail. Action : une par étape.
- Étape 1 : titre « Mot de passe oublié », « Adresse e-mail », « Recevoir un code », « J'ai déjà un code » (discret, mène à l'étape 2 sans envoyer de code), lien « Retour à la connexion ».
- Étape 2 : « Code reçu par e-mail », « Nouveau mot de passe » (8 caractères au moins), « Changer le mot de passe », lien « Demander un nouveau code », lien « Retour à la connexion ». L'adresse saisie est gardée et rappelée sous le titre : « Code pour <adresse> ». Sous le mot de passe : « 8 caractères au moins. » et « Afficher ».

| État | Texte |
| --- | --- |
| Envoi | « Envoi en cours », puis « Changement en cours », bouton désactivé |
| Code demandé, adresse connue ou non | « Si cette adresse a un compte, un code vient de partir. Regarde aussi les indésirables. » |
| Code laissé vide | Sous le champ : « Écris le code reçu par e-mail. » |
| Code faux ou expiré | « Code incorrect ou expiré. Demande un nouveau code. » |
| Mot de passe trop court | « Choisis au moins 8 caractères. » |
| Mot de passe trop long | « Choisis 128 caractères au plus. » |
| Mot de passe changé, autres sessions non fermées après deux essais | Sur la connexion, en attention : « Mot de passe changé, mais tes autres sessions n'ont pas pu être fermées. Refais « Mot de passe oublié » plus tard. » |
| Trop d'essais, service injoignable | Les mêmes textes qu'à la connexion |

### Se déconnecter
- Tâche 7 : un bouton discret « Se déconnecter » sur « Sources », sans bouton crème. La barre du bas arrive en tâche 8.

### Sources (`/`)
- Question : qu'est-ce qui est à greffer ? Réponse : au socle, rien, faute de source. Action : aucune (l'ajout arrive avec la tranche suivante).
- Dans l'ordre : titre « Sources », l'état vide, « Se déconnecter » (discret), la barre.

| État | Texte |
| --- | --- |
| Vide, première fois (le seul cas du socle) | « Aucune source pour l'instant. » puis « Tu ne peux pas encore en ajouter : c'est la prochaine étape du projet. » |

### Skills (`/skills`)
- Question : quel skill attend quelque chose de moi ? Réponse : au socle, aucun. Action : aucune.
- Dans l'ordre : titre « Skills », l'état vide, la barre.

| État | Texte |
| --- | --- |
| Vide, première fois | « Aucun skill suivi pour l'instant. » puis « Chaque skill affichera ici le nombre de sources à greffer. » |

### Commun à Sources et Skills
- Barre : « Sources » et « Skills », icône et mot. L'entrée courante se distingue par un fond, pas par la couleur seule (`DESIGN.md` ne le prévoit pas). En bas sur téléphone, en colonne à gauche à partir de 1 024 px.
- Erreur (base qui ne répond pas) : titre « Chargement impossible », « Cet écran ne s'est pas chargé. Réessaie dans un instant. », bouton « Réessayer », désactivé pendant le nouvel essai. La barre reste.
- Service de connexion injoignable : retour à la connexion, qui l'annonce comme indisponible. L'accès reste fermé.
- Après un envoi refusé, le focus clavier revient dans le formulaire.
- Chargement : rien au socle, les écrans n'ont aucune donnée à attendre. L'état arrive avec la première liste.
- Aucun pêche, aucune date d'analyse (aucune analyse n'existe).

## À vérifier pendant le socle
Points que la documentation ne tranche pas. Chacun a un repli.

| Point | Repli |
| --- | --- |
| Un utilisateur créé dans Neon sans mot de passe peut en poser un par « Mot de passe oublié » | Ouvrir l'inscription le temps d'un appel fait par Antoine, puis la fermer |
| Fermer l'inscription bloque aussi l'appel direct à l'adresse Neon | Refuser la création par le webhook `user.before_create` |
| La branche `test`, en schéma seul, reprend l'authentification | L'activer à part sur cette branche |
| Les adresses changeantes des previews sont acceptées à la connexion | Jouer la QA sur une adresse de preview fixe |

Réponses au 23/12/2026 (tâche 6) :

1. **Mot de passe d'un utilisateur qui n'en a pas** — confirmé en tâche 7 sur `test` : la réinitialisation par code a créé le mot de passe, la connexion a réussi et l'adresse est vérifiée chez Neon.
2. **Appel direct une fois l'inscription fermée** — vérifié le 24/12 sur l'adresse Neon de `test`, avec une adresse bidon : `sign-up/email` refusé (400), aucun code de connexion enregistré pour une adresse inconnue (la réponse dit pourtant « success »), lien magique absent (404). Toujours un seul utilisateur. `/api/auth` répond 404. A3 est tenu sans le repli par webhook. À rejouer en production (tâche 9).
3. **Authentification de la branche `test`** — observé le 23/12 : aucune sans activation à part. La production n'en avait pas non plus, donc la reprise par copie de schéma n'est pas prouvée. Le schéma `neon_auth` est inaccessible au rôle `app`.
4. **Adresses de preview** — d'après la documentation Neon, non testé : les domaines de confiance sont réglés par branche, un joker n'est admis que comme premier label entier. Ne jamais ajouter `https://*.vercel.app` : ajouter à l'identique une adresse de preview fixe. La même liste filtre l'en-tête `Origin` à la connexion. `localhost` est autorisé d'office sur `test`.

## Risques ouverts
- **Traité par l'ADR-008** (alias secret et limite des POST). Un tiers qui connaît l'adresse admise peut consommer ses essais : tous les appels partent de l'adresse IP du serveur. Le message « Trop d'essais » (429), ou la durée de réponse, peut aussi désigner cette adresse, car les autres ne sont jamais envoyées aux routes de connexion de Neon. Panne partielle (clés publiques qui répondent, routes de connexion en 5xx) : l'adresse admise lit « indisponible », les autres « incorrect ».
- Effet concret de ce blocage : Antoine peut être empêché de se connecter et de réinitialiser son mot de passe. Trois codes faux annulent son code en cours (lu dans Better Auth 1.7.31, non mesuré chez Neon).
- **Réduit par l'ADR-008.** Un tiers qui connaît l'adresse peut tenter de deviner le code : 6 chiffres, 5 minutes, 3 essais par code, compteur remis à zéro à chaque demande. Avec les valeurs lues, environ 0,4 % de réussite par jour ; calcul non mesuré.
- Si Neon se tait pendant un changement de mot de passe, ou l'applique après le délai, les anciennes sessions restent ouvertes sous « indisponible ». Refaire « Mot de passe oublié » une fois le service revenu.
- À confirmer avec VoiceOver : un envoi par la touche Entrée depuis le champ fautif n'y déplace pas le focus, déjà sur place ; l'erreur sous le champ pourrait ne pas être annoncée.

## Conditions de /qa
- Le scénario 5 (retour arrière après déconnexion) se joue avec une vraie session : aucun test automatique ne se connecte.

## Questions ouvertes
- [ ] Les tests qui touchent la base tournent-ils aussi sur GitHub ? — à trancher par Antoine avant la tâche 9. Recommandation : non pour l'instant. Ils tournent sur son Mac avant chaque PR, et aucune adresse de base n'est confiée à GitHub.
