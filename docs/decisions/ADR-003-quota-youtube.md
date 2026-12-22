# ADR-003 — Détecter les vidéos par l'API YouTube officielle

**Date** : 2026-12-22 · **Statut** : accepté

## Contexte
Le service de transcription offre 10 requêtes par jour. Vérifier un channel en coûte une, autant que lire une vidéo.

## Décision
L'app relève les channels par l'API officielle de YouTube. Les 10 requêtes du service de transcription servent seulement à lire. Une vidéo en trop attend le lendemain.

## Alternatives écartées
- Offre Pro du service, 120 $ par an — inutile au volume actuel.
- Offre gratuite pour tout — 5 vidéos par jour avec 5 channels, moins à chaque channel ajouté.
- Sous-titres par l'API officielle — réservés à qui peut modifier ceux de la vidéo.

## Conséquences
- Une clé Google est à créer par Antoine.
- Le service de transcription est un tiers non officiel : un seul point d'entrée dans le code, pour en changer.
- Passage à l'offre Pro si plus de 10 vidéos attendent pendant une semaine.
