# RM-002 · rapport intermédiaire de phase A

**21 décembre 2026 · CODEX_VM · alpha-0.1.2.0 · Windows 0.1.2.0**

**Verdict favorable pour la phase A.** Les deux finitions et le cycle d’installation privé sont éprouvés. L’identité de David et GPTouille reste à intégrer sur instruction de Dot. Aucun Setup définitif, transfert ou travail sur ZI.

## Traçabilité

- Le fast-forward sur main a confirmé le brief [RM-002](../missions/RM-002_premiere_livraison_personnelle.md) à `c7eb8c5163a7bfc1b9a5cff21953fb01693ac8b6`. Référence [recette Dot](RM-001_recette_dot.md) à `6ac20b20dfb5e0fa168fe18a9cadf17240696311`.
- [Source de la compilation](https://github.com/ugadavid/raconte-moi/commit/b2304d8d0da93c51681cd9125a206ed3476764f8) et SHA relu dans F1 : `b2304d8d0da93c51681cd9125a206ed3476764f8`. Le compte rendu est un commit ultérieur.
- Exécutable autonome de qualification : `CC0A352807038C7DBBDA89B9141CEFDAE3B72BAD3695A58295DBA6FB00140990`. Le projet fixe la version. Les messages, le titre Windows, F1, les fichiers de version, la notice embarquée, le manifeste, le journal et l’entrée installée reprennent cette version.
- Preuves locales ignorées par Git dans `bin\Preuves-RM002\` sous le dépôt. Avant et Apres contiennent les captures comparables. Installe contient les seuls témoins fictifs retenus et les traces du parcours installé. Le dossier contient également verdict.txt, les traces du banc, celles de la relance et deux manifestes. Aucune capture ou donnée de recette envoyée sur GitHub.

## Retouches contrôlées

Le seul changement dans le style du tableau concerne la couleur des conseils sous les outils. Les conseils reprennent le texte secondaire de chaque thème. Aucun changement de police, de taille, de position, d’outil ou de caméra. Le cadrage optimal est recalculé au démarrage, sans promesse de zoom exact.

Comparaison pixel par pixel avec les captures RM-001 de la même scène Complices, même thème, caméra, outil et surface de rendu par paire. Écran 1920 × 1080 et fenêtre réduite à 1080 × 720. Les intervalles ci-dessous excluent la borne de droite et du bas.

| Cas | Surface | Seule zone modifiée (x, y) |
| --- | --- | --- |
| Sombre et clair, vue à 120 % | 1920 × 1009 | 704–1216, 74–102 |
| Fenêtre réduite | 1064 × 681 | 276–788, 74–102 |
| Inspecteur texte visible | 1064 × 681 | 285–778, 74–87 |
| Toile vide | 1920 × 1009 | 704–1216, 74–102 |

Le PNG complet 2288 × 1418 et le SVG redécodé à 1144 × 709 sont identiques pixel par pixel aux rendus de référence. Le banc a aussi vérifié l’export hors vue, la réduction à 4096 px, les liaisons, le texte et la séparation caméra / document.

Le titre courant est transmis à la demande de sauvegarde ou d’export, sélection comprise. Seule la suggestion est nettoyée. Les 16 cas du [test des noms](../tests/DocumentNames.cs) vérifient les trois extensions et la relecture JSON des titres originaux, notamment les contrôles, les suffixes DOS, les accents, les extensions répétées et la coupure Unicode.

Dans les dialogues Windows du programme installé, le titre fictif « Été : rêve ?... » donne « Été _ rêve _ » suivi de .excalidraw, .png ou .svg. Après enregistrement, le JSON conserve le titre initial et la liaison de la flèche. Un titre vide donne « Mon idée.excalidraw ». Le titre « nul.Récit... » donne « _nul.Récit.excalidraw » avec le titre intact et cinq objets sur disque.

Le rectangle ajouté au pointeur a été exporté seul en PNG, relu visuellement, et seul en copie éditable renommée dans le dialogue. Son identifiant concorde avec le cinquième objet du brouillon. Le SVG de toute la scène a été relu comme XML, avec le texte « lune », la police WOFF2 intégrée et les tracés.

## Installation réelle

[Procédure et intégration future](../installer/README.md). Inno Setup 7.1.1, assistant moderne en français vérifié visuellement sur la VM. Installation x64 par utilisateur, sans élévation. Les deux constructions de qualification ont le même AppId `{A3D582DB-CBE3-4E2D-96AF-72B85EF77D74}`. Le répertoire est `%LOCALAPPDATA%\Programs\Raconte-moi-Qualification`. Le profil quotidien et le dossier de journaux préexistaient. Le raccourci vérifié pointe sur l’exécutable installé avec --recette et un dossier de travail dédié. Les essais ont utilisé uniquement les données fictives de .test\RM002\.test.

1. Contrôle d’absence puis installation d’un prédécesseur créé uniquement pour le test. Aucune version précédente du Setup n’avait été distribuée. L’exécutable original RM-001 a été repris sans modification, SHA256 `CAE6E433D396A7C9D2D7B27CC2629331CEE45C529501CE06707CB3B572BD20D3`, contrôlé à nouveau après nettoyage. Setup de test `926A83F2D4CCAD80E410BF4E77119C6CCE10E10412C22B15CFA054FC8A55A347`.
2. Ouverture par le raccourci, scène fictive en thème clair et fichier externe enregistré. Accueil de l’assistant de mise à jour observé en français puis annulé. Mise à jour effective par Inno en mode silencieux vers 0.1.2.0. SHA256 du Setup de qualification `B63EFD6A7677BD8FA803EC7040372756339A39BD07CBF81E0A2DA016484B28D8`. Document, session, secours et thème identiques par empreinte avant relance. Un raccourci dans le menu Démarrer et une entrée HKCU. Cible, arguments, version, manifeste et empreinte de la charge relus.
3. Désinstallation par le désinstalleur inscrit. Vérification de l’absence de l’entrée, du raccourci et du dossier installé. Les onze fichiers témoins sont restés identiques, y compris les documents externes, les réglages, les deux générations de récupération et le journal. Evergreen 159.0.4402.72 toujours présent.
4. Réinstallation neuve de 0.1.2.0, onze empreintes inchangées. Démarrage par le raccourci, thème clair, scène à cinq objets. Ctrl + O sur le document du prédécesseur a retrouvé ses quatre identifiants et la liaison. Réouverture de la sélection éditable produite par RM-002 avec son seul objet.

## Diagnostic, échecs et limites

- Refus de remplacement dans le dialogue natif puis annulation. Aucun faux succès, original à quatre objets inchangé, brouillon modifié à cinq objets conservé. Une tentative d’ouverture de JSON tronqué a produit io-open, JsonReaderException. Les empreintes du document et du brouillon sont restées identiques. Le refus par fichier verrouillé et la récupération d’un primaire invalide ont été contrôlés par le banc instrumenté.
- F1 et menu ouvrent Présentation, Raccourcis, Version, Outils dans cet ordre. Signalement local avec aperçu, destination manuelle My Tickets, deux minutes figées et annulation. Aucun envoi. Journal normal dans `%LOCALAPPDATA%\McSkys\Logs\Raconte-moi\atelier.jsonl`, 512 Kio et une génération précédente. Contrôle dans le profil isolé, sans titre, nom de fichier ou dessin fictif retrouvé. Repli mémoire limité à 512 événements testé.
- La détection Evergreen a réussi sur ce poste déjà équipé. La branche d’absence arrête l’installation avec des indications vers Microsoft. Pas de test par suppression du runtime partagé. Aucun changement des réglages DPI du système. La comparaison 100 % / 150 % de l’identité graphique reste pour la phase B. Les contrôles visuels de l’assistant ont porté sur l’accueil et l’annulation. Le cycle d’installation, mise à jour, désinstallation et réinstallation a été exécuté en mode silencieux.
- Les essais identifiés ont été retirés après conservation des preuves locales. Relance effective depuis le raccourci après nettoyage sur un profil fictif vierge. L’exemple sombre revient avec 54 objets, non modifié, cadré à 120 % sur cet écran. Fermeture, désinstallation finale, suppression du dernier profil de test et des deux Setup non livrables après contrôle de leurs empreintes. Aucune instance de qualification restante.

**Arrêt en attente des ressources choisies et du signal de Dot.**
