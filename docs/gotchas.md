# Pièges connus

<!-- Une ligne par piège : symptôme → cause → parade. Grep avant d'ajouter. L'agent scribe alimente ce fichier. -->
<!-- Les quatre lignes ci-dessous viennent de tes projets précédents ; supprime celles qui ne s'appliquent pas. -->

- Route appelée par une machine (tâche Claude, cron, webhook) redirigée vers la page de connexion → le contrôle de session de `proxy.ts` couvre toutes les routes → l'ajouter à `publicRoutes` et vérifier la clé ou la signature dans la route.
- Mot de passe de production valable sur une branche de test → une branche Neon enfant copie les données, les comptes et les mots de passe de sa mère, sauf si celle-ci est protégée (offre payante) → branche en schéma seul, et réinitialiser le mot de passe de ses rôles.
- `.env.local` pointe vers la production → `neon link` y écrit les adresses de la branche choisie → toujours passer `--branch` avec une branche de test.
- Une policy RLS sans effet → le rôle propriétaire de Neon, et tout rôle créé dans la console, contourne la RLS → un rôle créé avec `neon roles create --access read_write`.
- Session révoquée encore acceptée quelques minutes → l'authentification Neon garde la session en cache 5 minutes par défaut → réduire `sessionDataTtl` si une action l'exige.
- Montant faux de quelques centimes après calcul → float côté JS → stocker et calculer en entiers `_cents`, formater seulement à l'affichage.
- Enum Postgres impossible à modifier sans migration lourde → utiliser `text` + `CHECK (col IN (...))`.
- Formulaire de contact spammé → ajouter honeypot + rate limit + vérification du temps de remplissage ; tester en local, jamais sur le formulaire en prod.
- « Sources » vide après avoir recréé l'utilisateur dans Neon → le compte est lié à l'identifiant Neon, pas à l'adresse : un nouvel utilisateur ouvre un compte vide → ne pas supprimer l'utilisateur ; sinon, rattacher `account.auth_user_id` au nouveau.
- Règle de pare-feu ou contrôle limité à la page d'un formulaire, contourné → une action serveur Next s'exécute quel que soit le chemin du POST → filtrer sur la méthode, et vérifier les droits dans l'action (ADR-008).
- Appel à Neon Auth abandonné qui lève au lieu de rendre un 502 → le SDK ne reconnaît que `AbortError` ; le `TimeoutError` d'`AbortSignal.timeout` passe pour une erreur interne → abandonner avec une `AbortError` (`src/auth/fetch-timeout.ts`).
- Action serveur sans effet quand le proxy redirige son POST (déconnexion pendant une panne) → une action redirigée ne s'exécute pas → laisser passer ce POST précis dans `proxy.ts`.
