## QA — foundation — 2026-12-25

**Bilan : 5 PASS, 0 FAIL.** Une réserve sur le scénario 3 (ci-dessous). P1, trouvé pendant la recette, est corrigé.

**Conditions** : `http://localhost:3000` (commit `9a64a19`, app déjà lancée sur la branche de test), Chromium sans écran à 390 × 844. `playwright-cli` n'est pas installé : la bibliothèque Playwright du projet a servi. Safari et WebKit non testés. Aucun test automatique relancé.

| # | Scénario | Résultat | Preuve |
|---|---|---|---|
| 1 | Connexion | PASS | Joué à la main par Antoine, dans Chrome |
| 2 | Refus | PASS | À la main ; adresses inconnues rejouées par `qa-tester` (même message) |
| 3 | Intrus | PASS, avec réserve | Refus côté serveur d'une session valide, voir ci-dessous |
| 4 | Mot de passe oublié | PASS | À la main |
| 5 | Déconnexion | PASS | À la main |

### Scénario 3, détail
- App relancée avec `ALLOWED_EMAIL=autre@exemple.test`, passée dans la commande seulement. Rechargement dans Chrome : page « Connexion », sans « Sources ».
- Session valide au rechargement : une session non expirée sur `test`, et `GET /` a passé le tri du proxy avant d'être renvoyé par la page (une requête sans cookie n'atteint pas l'app et ne laisse pas cette ligne au journal).
- Table `account` sur `test` : 1 ligne avant, 1 ligne après.
- Réserve : aucun second utilisateur n'a été créé dans Neon. L'app refuse une adresse non admise avant tout appel à Neon ; ce refus a été joué avec des adresses fictives.
- Configuration normale rétablie ensuite.

### Section « UI » : ce qui a été vérifié
| Élément | Résultat |
|---|---|
| Connexion : ordre, textes, aucune inscription ni autre fournisseur | PASS |
| « Connexion en cours », bouton désactivé | PASS (P1 corrigé) |
| « Écris ton adresse e-mail. » / « Écris ton mot de passe. », adresse mal formée comprise | PASS |
| Refus d'une adresse non admise, focus rendu au mot de passe | PASS |
| « Afficher » / « Masquer », icône et mot, au clavier | PASS |
| Oubli, étapes 1 et 2 : ordre, textes, « Code pour <adresse> », « 8 caractères au moins. » | PASS |
| « J'ai déjà un code » sans annonce d'envoi | PASS |
| « Envoi en cours », « Changement en cours », boutons désactivés | PASS |
| Code demandé pour une adresse inconnue, code vide, code faux | PASS |
| Mot de passe de 7 et de 129 caractères | PASS |
| `?changed=1` et `?changed=sessions-ouvertes` | PASS à l'affichage seul (URL saisie à la main) |
| Double soumission (Entrée répétée, clic forcé, double clic) : un seul envoi | PASS |
| Clavier : ordre logique, contour de 2 px sur chaque élément | PASS |
| Cibles d'au moins 44 px de haut | PASS |
| Pas de défilement horizontal à 390 et 320 px, adresse très longue comprise à 390 px | PASS |
| Un seul bouton crème, aucun pêche | PASS |
| Cookie de session factice sur `/` et `/skills` : retour à la connexion | PASS |
| `/api/auth/*` (deux chemins) répond 404 | PASS |
| Console, requêtes échouées, réponses 4xx/5xx sur les écrans joués | PASS (rien) |
| « Trop d'essais », « service indisponible » | NON JOUÉ : panne et limite non provocables sans toucher à la configuration |
| « Mot de passe changé » après un vrai changement | PASS (scénario 4, à la main) |
| Sources, Skills, barre | PASS (scénario 1, à la main) |
| « Chargement impossible », « Réessayer » | NON JOUÉ : panne à provoquer |
| Session réellement expirée | NON JOUÉ : session requise |

Couverture automatique existante pour les écrans non joués, citée à part et non relancée : `src/app/(app)/page.test.tsx`, `skills/page.test.tsx`, `error.test.tsx`, `layout.test.tsx`, `src/components/Dock.test.tsx`, `src/auth/require-account.test.ts`, `src/auth/actions.test.ts`, `tests/integration/accounts.test.ts`.

### Problèmes
**P1 — Ancienne erreur de champ affichée pendant le nouvel envoi (gravité : faible) — CORRIGÉ (`9862c4e`)**
Même défaut sur « Mot de passe oublié », corrigé aussi. Tests ajoutés, relu et approuvé ; pas rejoué à la main.
1. Sur `/auth/sign-in`, saisir `pas-une-adresse` et un mot de passe quelconque, « Se connecter ».
2. « Écris ton adresse e-mail. » s'affiche.
3. Corriger en `inconnu@exemple.test`, renvoyer.
- Attendu : pendant « Connexion en cours », plus d'erreur sous un champ corrigé.
- Obtenu : l'erreur reste sous l'adresse valide jusqu'à la réponse (au moins 0,8 s). Capture `04-envoi.png`.

### Hors spec mais observé
- Scénario 3 (gravité : moyenne, sur la spec) : l'app refuse une adresse non admise avant tout appel à Neon. Le second utilisateur n'obtient donc jamais de session, et le scénario tel qu'écrit ne teste pas le refus côté serveur (A4). La spec est complétée, et le refus a été joué (scénario 3).
- `?changed=1` et `?changed=sessions-ouvertes` affichent leur message à quiconque ouvre l'adresse, sans changement de mot de passe (gravité : faible).
- Retour arrière depuis l'étape 2 de « Mot de passe oublié » : retour à la connexion, pas à l'étape 1. « J'ai déjà un code » permet de reprendre (gravité : faible).

### À confirmer
- VoiceOver : un envoi par la touche Entrée depuis le champ fautif n'y déplace pas le focus ; l'erreur sous le champ pourrait ne pas être annoncée. Non corrigé.

### Laissé tel quel (décision d'Antoine)
- `?changed=…` saisi à la main, et le retour arrière depuis l'étape 2 de « Mot de passe oublié ».

### Traces
- Captures et script : `/private/tmp/claude-502/s/476342945757/scratchpad/qa/` (temporaire).
- Envois valides de formulaire : 4, tous avec des adresses `@exemple.test`. Les envois de champs vides ou mal formés s'arrêtent à la validation.
