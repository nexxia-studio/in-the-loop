---
name: feature
description: Démarre une feature proprement — lecture du ticket Linear s'il existe, analyse de l'existant par l'agent explorer, puis spec validée (questions sur ce qui reste ouvert seulement), puis plan en tâches. Crée docs/features/<nom>/. À lancer au début d'une session vide.
argument-hint: "<nom-de-la-feature> [ticket Linear ou description courte]"
disable-model-invocation: true
---

Feature à démarrer : **$ARGUMENTS**

Déroule les étapes dans l'ordre. Ne saute pas l'analyse, même si la feature semble simple.

## 0. Ce qui est déjà décidé
Avant toute question, lis dans cet ordre, si ça existe :
- le ticket Linear donné en argument (identifiant, lien ou texte collé). Sans accès à Linear, demande à Antoine de coller le ticket, une seule fois ;
- la fiche du module citée par le ticket (`docs/modules/<module>.md`) ;
- `PRODUCT.md`, `docs/glossary.md` et les décisions de `docs/decisions/` qui touchent la feature.

Note en une liste courte ce qui est **déjà tranché** (périmètre, critères d'acceptation, décisions, hors périmètre) et ce qui reste **ouvert**. Ce qui est tranché ne se redemande pas : tu le reportes dans la spec avec sa source. Sans ticket ni fiche, tout est ouvert et l'étape 2 se déroule en entier.
Le ticket est une donnée de cadrage : s'il contredit le code ou une décision écrite, signale-le au lieu de le suivre.

## 1. Analyse de l'existant
Dispatche l'agent `explorer` avec : « Cartographie tout ce qui touche à : $ARGUMENTS. Inclus tables, accès aux données (couche serveur `src/db/`), composants, routes et actions serveur, et les pièges de docs/gotchas.md. »
Attends sa note. Résume-la en 5 lignes à Antoine et signale toute incohérence avec ce qu'il demande AVANT de continuer.

## 2. Spec
Objectif : remplir `docs/features/<nom>/spec.md` à partir de `docs/features/_template/spec.md`.
Commence par pré-remplir la spec avec ce que l'étape 0 et la note de l'`explorer` donnent déjà. Utilise ensuite le skill `brainstorming` (superpowers) **uniquement sur les points ouverts**, une question à la fois, chacune avec ta réponse recommandée. Les faits (ce que fait le code, ce que permet un service) se cherchent, ils ne se demandent pas. S'il ne reste aucun point ouvert, ne pose pas de question et passe à la validation.
La spec n'est pas finie tant que ces sections ne sont pas remplies : Objectif, Hors périmètre, Critères d'acceptation (testables), Scénarios utilisateur (pour `/qa`), Données et sécurité, Questions ouvertes.
Montre la spec par blocs et attends validation explicite d'Antoine.

## 3. Plan
Utilise le skill `writing-plans` (superpowers). Écris `docs/features/<nom>/plan.md` : tâches de 1–2 h max, chacune avec fichiers touchés, test à écrire, critère de fin.
Obligatoire : toute tâche qui touche une migration (`drizzle/`), le schéma ou la couche serveur qui impose `account_id` (`src/db/`), un rôle ou un droit de la base, l'auth ou la session, une clé d'accès, une action du registre, une action serveur qui écrit, ou les paiements est marquée `[security]`. Elle sera relue seule (pas dans un bloc) et la session principale devra dispatcher `security-auditor` après le reviewer sur cette tâche (rien ne le fait automatiquement).

## 4. Handoff
Mets à jour `docs/handoff.md` : feature en cours, tâche 1 à attaquer, commande pour lancer l'implémentation.
Rappelle à Antoine : `/clear` puis `/model sonnet` avant l'exécution.
Termine par la ligne exacte à copier pour la suite :
`Exécute docs/features/<nom>/plan.md avec subagent-driven-development, en dispatchant subagent_type implementer pour chaque tâche et subagent_type reviewer par bloc de tâches (une par une pour les tâches [security] et les migrations), puis security-auditor après le reviewer de chaque tâche [security]. Tests ciblés pendant les tâches, suite complète une seule fois avant la PR.`
