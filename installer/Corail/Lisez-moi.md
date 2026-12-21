# Corail · Raconte-moi !

**RM-002 · alpha-0.1.2.0 · 21 décembre 2026**  
David a choisi la proposition B. Corail, le poulpe rouge au béret bleu, tient un crayon sur l’icône. Dans l’atelier, ses trois crayons et l’ampoule devant les Alpes racontent la naissance d’une idée.

[Mission RM-002](../../missions/RM-002_premiere_livraison_personnelle.md) · [Rapport de préparation](../../reports/RM-002_preparation.md) · [Accueil en grand](Raconte-moi-Accueil.png) · [Fin en grand](Raconte-moi-Fin.png)

![Maquette de l’accueil, de la progression, des icônes et du bandeau de l’atelier](Raconte-moi-Accueil.png)

## Fichiers à intégrer

| Emplacement | Ressource | Contrôle dans Windows |
| --- | --- | --- |
| Exécutable et fenêtre | [Windows/Raconte-moi.ico](Windows/Raconte-moi.ico) pour `ApplicationIcon` et `Icon` | Fenêtre, barre des tâches, raccourci, Setup et désinstallation |
| Bandeau de l’atelier | [Windows/Corail-128.png](Windows/Corail-128.png) affiché à environ 32 px CSS | Transparence sur les deux thèmes, place du titre et des commandes en fenêtre étroite |
| Bienvenue et fin | [Assistant/Atelier-100.png](Assistant/Atelier-100.png) et ses six autres tailles | L’ampoule, les yeux et le carnet restent visibles. Le texte reste dans l’interface. |
| Étapes intermédiaires | [Assistant/Corail-100.png](Assistant/Corail-100.png) et ses six autres tailles | Béret et crayon entiers, sans carré opaque autour du portrait |

Les originaux [Corail](Sources/Corail.png) et [Atelier](Sources/Atelier.png) sont conservés sans redessin. L’ICO contient les dix tailles des PNG transparents du dossier [Windows](Windows), de 16 à 256 px (16, 20, 24, 32, 40, 48, 64, 96, 128, 256). Le [relevé SHA-256](SHA256SUMS.txt) couvre les 29 fichiers graphiques, planches comprises.

| Série [Assistant](Assistant) | 100 | 125 | 150 | 175 | 200 | 250 | HD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Atelier, en px | 202 × 386 | 269 × 515 | 336 × 643 | 403 × 772 | 430 × 824 | 534 × 1022 | 656 × 1256 |
| Corail, côté en px | 58 | 77 | 97 | 116 | 124 | 159 | 220 |

Les variantes verticales conservent les proportions par recadrage centré. La variante HD agrandit légèrement la source de 620 × 1254 px. Contrôler le rendu réel à 100 % et, si possible, à 150 %. Les deux planches servent à la comparaison visuelle. Ne pas les embarquer dans le programme.

## Du premier écran au premier dessin

À l’accueil, garder la phrase **« Une idée, un trait, une histoire. »** Sur la dernière page, afficher **« Lancer Raconte-moi ! »**, cochée par défaut et librement décochable avant **Terminer**.

![Maquette de la page Installation terminée avec la case Lancer Raconte-moi ! cochée](Raconte-moi-Fin.png)

Extrait à intégrer au script **de livraison** placé dans `installer`, en fusionnant les sections existantes. Garder la version dérivée du projet, l’AppId et les contrôles de la mission. Le script de qualification reste séparé.

```ini
[Setup]
DisableWelcomePage=no
DisableFinishedPage=no
SetupIconFile=Corail\Windows\Raconte-moi.ico
UninstallDisplayIcon={app}\Raconte-moi.exe
WizardImageFile=Corail\Assistant\Atelier-*.png
WizardSmallImageFile=Corail\Assistant\Corail-*.png

[Run]
Filename: "{app}\Raconte-moi.exe"; WorkingDir: "{app}"; Description: "Lancer Raconte-moi !"; Flags: postinstall nowait skipifsilent
```

[Documentation Inno Setup · lancement](https://jrsoftware.org/inno-setup/documentation/topic_runsection.htm) · [Volet](https://jrsoftware.org/inno-setup/documentation/topic_setup_wizardimagefile.htm) · [Portrait](https://jrsoftware.org/inno-setup/documentation/topic_setup_wizardsmallimagefile.htm)

## Recette du Setup définitif sur CODEX_VM

Attendre le signal de Dot pour la phase B. Effectuer les essais du lancement normal dans un profil de test isolé, sans toucher au profil réel. Le raccourci de livraison et la case ouvrent le programme installé sans argument de recette. Éviter tout second mécanisme de lancement automatique en fin d’installation.

| Essai à refaire en installation neuve et en mise à jour | Résultat à constater |
| --- | --- |
| Cliquer sur **Terminer** sans toucher à la case | Case initialement cochée. Un seul lancement depuis le répertoire installé. Contrôler le chemin du processus, la version Windows 0.1.2.0 et l’aide. |
| Décocher puis cliquer sur **Terminer** | L’assistant se ferme seul. Le raccourci permet toujours d’ouvrir l’atelier. |
| Installer en mode silencieux | Aucune ouverture de l’atelier à la fin de l’installation. |

Rejouer les autres contrôles de RM-002, dont désinstallation, réinstallation, conservation des fichiers témoins et des réglages, dessin, exports et diagnostic. Documenter les essais réels et leurs limites dans `reports/RM-002.md`. Après nettoyage, revérifier le point d’entrée installé. Dot refait la recette indépendante sur le Setup destiné à la remise privée.
