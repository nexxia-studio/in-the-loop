# Mettre en ligne sur loop.nexxia.pro

Tâche 9 du [plan](plan.md), pas à pas. Adresse décidée dans l'[ADR-007](../../decisions/ADR-007-adresse-loop-nexxia-pro.md). Commandes tirées des docs Neon et Vercel lues le 23/12/2026. Étapes 1 à 6 faites entre le 24 et le 26/12/2026 ; étape 7 en cours.

**Avant de commencer** : tâches 1 à 8 finies. Tout se lance sur le Mac, dans `~/in-the-loop`, branche `feat/foundation`. Ne pas relancer `neon link`. Aucune clé dans un fichier, un commit ou une conversation.

## 1. Écrire la CI et pousser
Dans Claude Code :

```text
Lis docs/features/foundation/go-live.md, puis fais la partie code de la tâche 9 de docs/features/foundation/plan.md : la CI, et un vercel.json avec "framework": "nextjs" et "regions": ["fra1"]. Fusionne d'abord origin/main dans feat/foundation. Pousse la branche et ouvre la PR. Ne fusionne pas la PR et ne touche pas à la production.
```

Francfort est à côté de la base ; par défaut, Vercel calcule aux États-Unis.

## 2. Préparer la base de production
La migration. L'adresse du propriétaire ne sert que le temps de la commande, sans s'afficher :

```bash
DATABASE_URL_UNPOOLED="$(neon connection-string production --role-name neondb_owner)" pnpm drizzle-kit migrate
```

Vérifier que `account` est bien arrivée sur `production` :

```bash
neon connection-string production --role-name neondb_owner --psql -- -c "\dt public.*"
```

Si la table manque, s'arrêter : la commande a visé une autre base.

Le rôle limité, puis son droit de connexion :

```bash
neon roles create --name app --access read_write --branch production
neon connection-string production --role-name app --psql -- -c "SELECT current_user"
```

La seconde commande doit répondre `app`. Si la connexion est refusée, comme sur `test` :

```bash
neon connection-string production --role-name neondb_owner --psql -- -c "ALTER ROLE app WITH LOGIN"
```

## 3. Préparer la connexion
Remplacer `TON_ALIAS` par un alias réservé à la production (ADR-008) : il doit arriver dans ta boîte, ne servir nulle part ailleurs et contenir une partie aléatoire. Un alias devinable (`+loop` sur une adresse connue, `loop@…`) ne protège pas : le dépôt, le domaine et l'auteur des commits sont publics. Ne l'écrire dans aucun fichier, commit ou conversation. L'inscription se ferme avant que l'app soit en ligne.

```bash
neon neon-auth enable --branch production
neon neon-auth user create --email TON_ALIAS --branch production
neon neon-auth config email-password update --enabled --disable-sign-up --branch production
neon neon-auth oauth-provider delete --provider-id google --branch production
neon neon-auth config organization update --enabled false --branch production
neon neon-auth domain add https://loop.nexxia.pro --branch production
neon neon-auth domain allow-localhost disable --branch production
```

Neon active Google d'office : sa suppression (ci-dessus) est obligatoire.

Puis, à la main, car c'est éteint par défaut : console Neon → projet → branche `production` → page **Better Auth** → activer **Revoke sessions on password reset**. Sans lui, une session ouverte reste valable après un nouveau mot de passe.

Vérifier. La liste des fournisseurs doit être vide, et « Revoke sessions on password reset » activé dans la page Better Auth.

```bash
neon neon-auth config email-password get --branch production
neon neon-auth domain list --branch production
neon neon-auth oauth-provider list --branch production
```

## 4. Créer le projet Vercel
1. [vercel.com/new](https://vercel.com/new) → importer `nexxia-studio/in-the-loop`, nom `in-the-loop`, framework **Next.js**.
2. **Ne saisir aucune variable sur cet écran** : production et previews n'ont pas les mêmes valeurs. Lancer. Ce premier déploiement échoue, `main` ne contient pas encore l'app.
3. Settings → Environment Variables : ajouter chaque variable deux fois, une pour **Production**, une pour **Preview**, en type **Secret**.

| Variable | Production | Preview |
| --- | --- | --- |
| `DATABASE_URL` | commande A | celle de `.env.local` (rôle `app`, branche `test`) |
| `NEON_AUTH_BASE_URL` | commande B | celle de `.env.local` |
| `NEON_AUTH_COOKIE_SECRET` | commande C | relancer la commande C : une autre valeur |
| `ALLOWED_EMAIL` | l'alias de l'étape 3 | ton adresse actuelle, celle de `.env.local` |

```bash
# A : copie l'adresse du rôle limité, avec pooler
neon connection-string production --role-name app --pooled | pbcopy
# B : affiche l'adresse d'authentification
neon neon-auth status --branch production
# C : copie un secret neuf
openssl rand -base64 32 | tr -d '\n' | pbcopy
```

L'adresse du rôle propriétaire ne va jamais dans Vercel (ADR-005).

### Fermer les déploiements de forks
Le dépôt est public. Vercel → projet → Settings → Git : la protection des forks doit être active, sinon une PR externe tourne avec les variables Preview. GitHub → Settings → Actions → General : exiger l'approbation des workflows des contributeurs externes.

### Créer la règle du pare-feu
Avant de fusionner et de brancher le domaine : dès la fusion, la production répond sur son adresse `vercel.app`.

Vercel → projet → Firewall → ajouter une règle, puis publier :

| Champ | Valeur |
| --- | --- |
| Nom | `limite-post` |
| Si | Méthode égale à `POST` (aucune condition de chemin, voir ADR-008) |
| Action | Rate limit, fenêtre fixe, 600 secondes, 20 requêtes, par adresse IP |
| Au-delà | 429 |

## 5. Essayer la preview, puis fusionner
1. Redéployer la preview de la PR, pour qu'elle prenne les variables.
2. Admettre son adresse exacte sur la branche de test. Jamais `https://*.vercel.app`, qui admettrait les sites de tout le monde.

```bash
neon neon-auth domain add https://ADRESSE_DE_LA_PREVIEW --branch test
```

3. Se connecter sur la preview, jouer `/qa foundation`, vérifier que la CI est verte.
4. Fusionner. Vercel met la production en ligne.

## 6. Brancher l'adresse
Prérequis : la règle `limite-post` est publiée (étape 4).

1. Vercel → projet → Settings → Domains → Add Existing → `loop.nexxia.pro`. Ne pas ajouter `nexxia.pro`.
2. Vercel affiche une valeur de CNAME propre au projet. La copier telle quelle.
3. Chez l'hébergeur du DNS (Hostinger, d'après les serveurs de noms) → zone DNS de `nexxia.pro` → **ajouter** :

| Type | Nom | Valeur |
| --- | --- | --- |
| CNAME | `loop` | celle affichée par Vercel |

4. Si Vercel demande aussi un TXT `_vercel`, l'ajouter de la même façon. Ne modifier aucun autre enregistrement, ni les serveurs de noms.
5. Attendre que Vercel marque le domaine comme valide. Le certificat HTTPS se crée seul.

## 7. Vérifier en ligne
- [x] `https://loop.nexxia.pro/skills` sans session renvoie à la connexion. Vérifié le 26/12.
- [x] (27/12, Antoine) « Mot de passe oublié » envoie un code et permet de choisir le mot de passe. Sinon, appliquer le repli retenu à la tâche 6 (tableau « À vérifier » de la [spec](spec.md)).
- [x] Après connexion, « Sources » s'affiche vide. Vérifié par Antoine le 27/12.
- [x] (27/12, Antoine) Se connecter dans un navigateur, changer le mot de passe dans un autre, recharger le premier après plus d'une minute : page de connexion. Sinon, ne pas rester en ligne.
- [ ] Après une longue inactivité (une nuit), se connecter : la connexion doit aboutir. Si « Le service de connexion est indisponible » apparaît à tort, Neon met plus de temps à se réveiller : relever `AUTH_TIMEOUT_MS` (`src/auth/fetch-timeout.ts`). La lecture de session du SDK garde ses 3 secondes, non réglables.
- [ ] La limite répond : la commande suivante finit par des `429` (envois vides, rien ne part vers Neon). Attendre ensuite 10 minutes avant de se connecter depuis le même réseau.

```bash
for i in $(seq 1 25); do curl -s -o /dev/null -w '%{http_code} ' -X POST https://loop.nexxia.pro/auth/sign-in; done; echo
```
- [x] Une seule ligne dans `account`, relevé le 27/12 :

```bash
neon connection-string production --role-name neondb_owner --psql -- -c "SELECT count(*) FROM account"
```

- [x] Une PR d'essai avec une erreur de typage est rouge, puis fermée sans fusion. Vérifié le 27/12 (PR 13 : échec à `pnpm typecheck`).

**En cas de problème** : Vercel → Deployments → Instant Rollback s'il existe une version saine. La base ne revient pas en arrière : une correction passe par une nouvelle migration.
