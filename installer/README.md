# Qualification Inno privée · phase A

Ces scripts servent à reproduire la recette sur CODEX_VM avec Inno Setup 7.1.1 et son fichier French.isl. Le script Inno refuse une compilation sans le symbole Qualification et son assistant refuse une autre machine. Le prédécesseur réutilise la charge originale RM-001 vérifiée par empreinte. Il n’existait pas de Setup distribué pour cette version.

## Rejouer en isolation

Depuis la racine du dépôt propre avec les dépendances du [README](../README.md), ouvrir PowerShell 7 sur la VM. Utiliser uniquement des fichiers fictifs. Le contrôle initial doit retrouver une machine sans cette installation.

```powershell
.\installer\Check-Qualification.ps1 -Expected absent
.\Build.ps1 -Recette
.\Build.ps1
.\installer\Build-Qualification.ps1
```

Le banc écrit dans .test et copie un PNG de démonstration au presse-papiers. La construction normale embarque la révision Git courante. Les deux installateurs temporaires dans bin\Qualification portent le préfixe NON-LIVRABLE. Ils utilisent le même AppId et un seul raccourci de menu Démarrer. Les voici à essayer dans l’ordre.

1. Installer le prédécesseur 0.1.1.0 puis exécuter `./installer/Check-Qualification.ps1 -Expected 0.1.1.0`. Lancer le raccourci contrôlé, jamais directement le fichier installé. Le raccourci passe --recette et fixe le répertoire de travail à .test\RM002. L’exécutable RM-001 d’origine sans argument utilise le profil courant.
2. Enregistrer un dessin fictif hors du dossier d’installation. Changer de thème. Fermer et relever les empreintes des fichiers du dossier .test\RM002\.test, y compris session\Raconte-moi\session.json, session.json.previous et theme.
3. Installer 0.1.2.0 par-dessus. Vérifier les empreintes avant relance. Exécuter `./installer/Check-Qualification.ps1 -Expected 0.1.2.0` puis lancer le raccourci. Contrôler F1, les gestes, les suggestions et les résultats des exports, y compris une sélection et un refus de remplacement.
4. Fermer. Désinstaller par l’entrée Windows de qualification. Vérifier l’état absent et les empreintes des documents et réglages. Réinstaller directement 0.1.2.0, vérifier le raccourci, rouvrir les documents. Conserver les preuves fictives hors du profil de test. Vérifier une relance après nettoyage, puis retirer uniquement l’installation et les essais de qualification.

La version Windows est lue depuis l’exécutable issu du projet. Les manifestes de qualification gardent les empreintes du Setup et de sa charge. Le contrôle vérifie la cible, la version, le répertoire, l’argument d’isolation, la présence du désinstalleur et la cohérence du manifeste. L’installation ne gère aucun document et ne contient aucune instruction de suppression des données.

## Intégration réservée à la phase B

David a adopté **Corail**. Le [kit et ses consignes de recette](Corail/Lisez-moi.md) sont disponibles. Attendre l’instruction de Dot pour la phase B. Conserver les sources graphiques à l’identique.

- Ajouter au Setup de livraison la case **« Lancer Raconte-moi ! » cochée par défaut**. Vérifier les deux choix après installation neuve et mise à jour, ainsi que l’absence de lancement en mode silencieux.

- PNG transparent et bandeau dans les ressources locales du projet. Examiner la lisibilité et la transparence sur les deux thèmes.
- ICO aux tailles 16, 20, 24, 32, 40, 48, 64, 96, 128 et 256 px. Renseigner ApplicationIcon du projet et Icon de la fenêtre. Vérifier l’exécutable, la barre des tâches et le raccourci réel.
- Côté Inno, SetupIconFile pour l’icône, UninstallDisplayIcon pour l’entrée, WizardImageFile pour l’illustration verticale accueil et fin, WizardSmallImageFile pour le portrait. Contrôler aussi le désinstalleur et les DPI 100 % et 150 %.
- Garder l’AppId du projet. Définir séparément le chemin, le libellé et le raccourci de livraison personnelle sans argument de test. Ne jamais remettre le script de qualification tel quel. Refaire la recette complète avant toute remise privée.

Le prérequis Evergreen est vérifié dans les emplacements [documentés par Microsoft](https://learn.microsoft.com/fr-fr/microsoft-edge/webview2/concepts/distribution). En cas d’absence, le message invite à installer ou réparer depuis la [page Microsoft](https://developer.microsoft.com/microsoft-edge/webview2/), puis à relancer. Aucun téléchargement, remplacement ou retrait automatique du runtime partagé.
