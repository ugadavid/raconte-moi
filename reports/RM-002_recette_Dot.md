# RM-002 — Recette indépendante de Dot

21 décembre 2026 · CODEX_VM · **GO-LIVRAISON PERSONNELLE alpha-0.1.2.0**.

## Référence réellement essayée

- [Rapport Codex](RM-002.md), publié sur main à `d0443ae7dd8b1c5cd76044debc2f1bc495245375` (distant vérifié).
- Setup privé `Raconte-moi-alpha-0.1.2.0-Setup.exe`, 62 141 911 octets, SHA-256 `A9A2896C888248AA779DB7B5FBC33669F19A319B0620C817DB10BFBAF43B636E`. Les trois empreintes du lot vérifiées avant et après recette.
- Compilation `6517a6ffa928af71495ce1352f37b8ba74496c57`, binaire `7C7D9FF61259E4519247EFCB70398A89857AF7D0F5103585A3062D953BE8B78B`, Windows 0.1.2.0.
- Profil fictif neuf créé dans le dossier d'isolation documenté, avec contrôle d'absence préalable ; aucun tableau quotidien ouvert. Contrôle du chemin du dialogue natif avant enregistrement.

## Ce que j'ai rejoué personnellement

| Contrôle | Constat |
|---|---|
| Installation interactive neuve depuis le Setup du lot | Assistant français ; portrait intact, progression ; case cochée visuellement dès la fin. Terminer ouvre une fenêtre de l'exécutable installé dans Programs/Raconte-moi, version alpha-0.1.2.0 ; un seul init dans le journal de ce lancement. |
| Mise à jour réelle depuis 0.1.1.0 | Désinstallation vérifiée, cinq fichiers témoins inchangés. Prédécesseur Inno de qualification reconstruit avec binaire RM-001 original, même AppId, raccourci de test --recette. Pas de lancement du prédécesseur. Version Windows 0.1.1.0 constatée. Installation du Setup livré par-dessus ; accueil, portrait, fin contrôlés. Case cochée initialement, décochée, Terminer : aucun processus. Une seule entrée et un seul raccourci, sans argument, version 0.1.2.0. Cinq témoins identiques. |
| Mise à jour silencieuse | Code retour 0, aucun processus, fichiers témoins intacts. |
| Réinstallation silencieuse après désinstallation | Absence constatée ; installation 0.1.2.0, aucun lancement, cinq témoins intacts. |
| Raccourci réel après mise à jour | Retrouve titre, thème clair, rectangle ajouté, brouillon modifié. Cadrage optimal recalculé à 110 % contre 120 % avant fermeture, comportement accepté par David. |
| Relance après nettoyage | Profil fictif vidé après archivage, raccourci réel : exemple sombre, 54 objets. Fermeture, désinstallation et absence contrôlées. |

## Fidélité graphique et fonctionnelle

Les 29 empreintes du kit approuvé (commit cf9164b) correspondent. Comparaison directe des pages d'accueil, de préparation et de fin effectivement affichées à 100 % avec les deux planches : illustration sans perte de l'ampoule, des yeux, du carnet ; portrait sans fond carré, icône de titre visible. Le texte et la case sont plus compacts et plus hauts que sur la planche dans le véritable assistant natif (pas de simplification ni d'omission des éléments). Dans l'atelier le bandeau Corail est net et transparent dans les thèmes clair et sombre, le dessin et la disposition de RM-001 conservés ; les conseils sont lisibles. Codex a contrôlé la fenêtre réduite et effectué la comparaison de pixels, et a vérifié les dix tailles ICO intégrées dans l'exe, le Setup et le désinstalleur. Son rapport distingue les limites.

J'ai intitulé l'exemple « Corail : essai ? ». Le dialogue Windows proposait `Corail _ essai _.excalidraw`. Fichier réellement écrit et relu avec le nom original et 54 objets. Dessin d'un rectangle supplémentaire au pointeur (55 objets dans le brouillon) et export PNG de la sélection, nom `Corail _ essai _.png`, image décodée 509 × 311. Original 54 objets, brouillon 55, thème clair, secours et PNG préservés après désinstallation/mise à jour/réinstallation. Les quatre rubriques F1 étaient dans le bon ordre et Version affichait le SHA compilé exact. Signalement local avec aperçu de deux minutes et destination My Tickets, annulé sans envoi ; journal fictif relu, pas de titre de test, nom de fichier ou chemin détecté.

## Couverture et réserves

Codex a exercé les six cas du Setup, notamment les deux états de la case en installation neuve et mise à jour et les deux modes silencieux. Ma contre-recette a rejoué les scénarios les plus discriminants ci-dessus sur le fichier **de remise**, et non un autre build. Pas de constat de régression bloquante. Je n'ai pas rejoué à l'identique les deux autres parcours interactifs de Codex ni tous ses exports et contrôles automatiques. Pas de vérification à 150 % ni de rendu de l'icône de barre des tâches/miniatures shell ; WebView2 présent, comportement sans runtime relu mais non exécuté (pas de suppression de prérequis partagé). Setup de livraison privée non signé. Pas de contrôle sur Zenith Ice.

## Remise et nettoyage

Le lot final reste inchangé dans `C:\Users\codex\Documents\Livraisons\Raconte-moi-alpha-0.1.2.0-ZI\` (Setup, manifeste, notice et SHA256SUMS). La livraison RM-001 conserve l'empreinte `CAE6E433D396A7C9D2D7B27CC2629331CEE45C529501CE06707CB3B572BD20D3`. Preuves fictives locales dans `bin/Preuves-Corail/Dot`, sans contenu privé ni binaire publié. Retrait de mon seul profil fictif et du prédécesseur temporaire, absence finale de l'installation contrôlée. Pas de changement sur ZI. David seul procède au transfert et à l'installation personnelle.

**Terminé.** Aucune RM-003.

