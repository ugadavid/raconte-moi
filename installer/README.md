# Raconte-moi ! · Setup privé et recette indépendante

Le [Setup français](Setup.iss) utilise le [kit de Corail](Corail/Lisez-moi.md) approuvé par David, le même AppId que la qualification et le moteur WebView2 Evergreen déjà présent. Un prérequis absent ou invalide interrompt l’installation avec l’adresse Microsoft. Aucun runtime partagé n’est installé ou retiré par ce Setup.

## Isoler le lancement normal avant d’ouvrir le Setup

Sur **CODEX-VM uniquement**, dans une console PowerShell 7 du compte de recette, à la racine du dépôt. Fermer tout atelier. Ne jamais utiliser un dossier préexistant pour ce test. Si une vérification échoue, interrompre la recette avant le lancement et identifier l’état existant.

```powershell
$ErrorActionPreference = 'Stop'
if ([Environment]::MachineName -ne 'CODEX-VM') { throw 'Machine inattendue' }
if (Get-Process Raconte-moi -ErrorAction SilentlyContinue) { throw 'Atelier déjà ouvert' }
$base = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'McSkys'
$profil = Join-Path $base 'Recette-Raconte-moi'
if ((Get-Item $base).LinkType -or (Test-Path -LiteralPath $profil)) { throw 'Vérifier le profil' }
New-Item -ItemType Directory -Path $profil
$lot = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Livraisons\Raconte-moi-alpha-0.1.2.0-ZI'
$manifest = Join-Path $lot 'Manifeste.json'
$meta = Get-Content $manifest -Raw | ConvertFrom-Json
$setup = Join-Path $lot $meta.setup
if ((Get-FileHash $setup).Hash -ne $meta.setupSha256) { throw 'Setup différent' }
.\tests\Check-Installed.ps1 -Manifest $manifest -State Absent
```

**Laisser ce dossier présent jusqu’à la fin des essais.** En lancement normal, [Program.cs](../Program.cs) vérifie le nom de la VM et l’existence du dossier. Les données, le cache WebView et le journal vont alors sous `$profil\.test\session`. Les dialogues proposent `$profil\.test`. Contrôler ce chemin avant d’écrire. Sans ce dossier ou sur un autre ordinateur, le lancement normal utilise le profil quotidien. Aucune variable d’environnement à transmettre au menu Démarrer. Ce mécanisme de recette ne crée pas de compte Windows.

## Essayer le fichier de la remise

1. Vérifier aussi les trois empreintes de SHA256SUMS.txt et celle du Setup dans le [rapport final](../reports/RM-002.md). Ouvrir le Setup du lot. Contrôler l’accueil et les portraits. Laisser **Lancer Raconte-moi !** coché, cliquer sur **Terminer**, vérifier F1 → Version et lancer la commande suivante.

   ```powershell
   .\tests\Check-Installed.ps1 -Manifest $manifest -State Open
   ```

2. Dessiner, changer le thème, enregistrer hors de l’installation dans le dossier fictif, exporter et rouvrir le tableau. Contrôler la session, son secours, le thème, les documents et le journal sous `$profil\.test\session\Logs\Raconte-moi`. Fermer puis vérifier `-State Closed`. Désinstaller via l’entrée Windows, vérifier `-State Absent` et comparer les témoins.
3. Rejouer depuis un état absent en décochant la case. Vérifier `Closed`, puis ouvrir le raccourci Démarrer et vérifier `Open`. Tester séparément `/VERYSILENT /SUPPRESSMSGBOXES /NORESTART` et vérifier `Closed`.
4. Pour chacune des trois mises à jour, repartir de l’état absent avec le même dossier de recette. Construire une fois le prédécesseur par `.\installer\Build-Qualification.ps1 -Predecessor`. Installer `bin\Qualification\NON-LIVRABLE-RM002-alpha-0.1.1.0.exe` puis vérifier `-State Closed -Predecessor`. Ne jamais lancer directement RM-001 qui ignore le dossier de recette. Seul son raccourci de qualification lui passe `--recette`. Installer par-dessus le **Setup du lot** et refaire les vérifications sans `-Predecessor`.
5. Après la dernière désinstallation et le contrôle d’absence, archiver les preuves fictives hors du profil. Retirer uniquement le dossier créé à la première étape et le prédécesseur de test. Préserver les profils quotidiens et les livraisons.

## Reconstruire séparément

Avec les [dépendances de compilation](../README.md) et Inno Setup 7.1.1, utiliser `.\installer\Build-Setup.ps1` sur un dépôt propre. La commande contrôle les 29 empreintes, compile l’application et place le lot dans `bin\Prive`. Le SHA source est celui du commit utilisé. Garder la remise testée pour la recette indépendante.

## Historique de la qualification de phase A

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
