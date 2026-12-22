# ADR-006 — Se connecter par e-mail et mot de passe

**Date** : 2026-12-22 · **Statut** : accepté

## Contexte
L'app a un seul compte et une inscription fermée. Il faut un mode de connexion que l'authentification Neon sait fermer.

## Décision
Connexion par e-mail et mot de passe, avec l'inscription désactivée dans Neon. L'app vérifie aussi côté serveur que l'adresse est celle admise.

## Alternatives écartées
- Google ou GitHub — le réglage qui ferme l'inscription n'est documenté que pour l'e-mail et le mot de passe (doc lue le 22/12/2026).

## Conséquences
- Le compte d'Antoine se crée avant de fermer l'inscription, sur la production et sur la branche de test.
- L'adresse admise vit dans une variable d'environnement : le repo est public.
- Le mot de passe oublié passe par un e-mail envoyé par Neon. À vérifier au socle.
