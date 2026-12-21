# Raconte-moi ! · alpha-0.1.2.0

Corail accueille le premier dessin dans [RM-002](reports/RM-002.md). Le Setup français est réservé à la remise privée à David après recette indépendante de Dot. Les [instructions de recette sur CODEX_VM](installer/README.md) précisent comment isoler un lancement normal. La [préparation](reports/RM-002_preparation.md) décrit les deux finitions.

Atelier de dessin local pour Windows x64. [Intention](BRIEF.md) · [Mission](missions/RM-001_atelier.md) · [Composants et licences](NOTICE.md) · [Compte rendu](reports/RM-001.md)

## Essayer l’atelier

Après installation, laisser la case **Lancer Raconte-moi !** cochée ou utiliser le raccourci du menu Démarrer. WebView2 Evergreen doit être présent. Le runtime .NET et les ressources sont intégrés. La référence RM-001 reste disponible séparément sur la VM.

1. Déplacer le cadre « Imaginer » par son bord. La flèche accompagne le mouvement. Double-cliquer sur le texte pour le modifier.
2. Essayer P pour le crayon, les cinq feutres en bas et les options de trait à gauche. Maintenir Espace et glisser pour se déplacer. Ctrl + molette zoome au pointeur. Le viseur en bas à droite recadre le contenu.
3. Cliquer sur + pour un tableau vide. Le titre se modifie en haut à gauche. Le menu ☰ permet de retrouver l’exemple.
4. Ctrl + S ouvre le dialogue d’enregistrement à chaque fois. Ctrl + O ouvre un fichier. « Partager mon idée » copie le PNG ou produit un PNG, un SVG ou une copie éditable. Désélectionner les objets ou décocher la sélection pour partager toute la scène.
5. F1 donne les raccourcis, la version, les notices et les outils de diagnostic. Échap revient à la toile.

## Retrouver son travail

À partir de la préparation RM-002, le dialogue propose le titre courant avec une extension adaptée, y compris pour la sélection. Seule la suggestion est adaptée aux règles de Windows. Le titre reste intact dans le tableau. La vue est recadrée sur le contenu à la réouverture.

Un fichier .excalidraw contient une scène JSON, son titre et les images utilisées. La caméra et le thème restent indépendants. Préférer des fichiers locaux. Limite de 48 Mio par fichier et de 4 096 px sur le grand côté des images produites.

Le dernier tableau revient à l’ouverture. Le brouillon local est différé de 550 ms après une modification terminée. Une interruption peut perdre le geste en cours ou la dernière fraction de seconde. La session et sa génération précédente se trouvent dans %LOCALAPPDATA%\McSkys\Raconte-moi\ sous les noms session.json et session.json.previous. Copier la génération voulue avant de la rouvrir si nécessaire. Pour conserver plusieurs idées, enregistrer chaque tableau dans un fichier distinct.

Les traces locales sont dans %LOCALAPPDATA%\McSkys\Logs\Raconte-moi\. Dans F1 → Outils, un signalement peut être relu, expurgé puis copié manuellement. Aucun envoi.

## Construire et vérifier

Sur Windows x64 avec PowerShell 7, .NET SDK 10.0.404, Node 24, npm 11 et Git, depuis le dépôt propre, exécuter les commandes suivantes. La première installation des dépendances nécessite les registres npm et NuGet.

```powershell
npm ci --ignore-scripts --no-audit --no-fund
.\Build.ps1 -Recette
.\Build.ps1
```

La recette instrumentée utilise uniquement .test pour ses données applicatives et fichiers fictifs. Elle remplace le contenu du presse-papiers par le PNG de démonstration. Le verdict et les captures locales y restent disponibles. La compilation normale régénère les ressources sans le banc d’essai et produit bin\VM avec manifeste, SHA256, notices et exemple. Ne pas redistribuer le binaire. L’option --recette de l’exécutable normal isole uniquement le profil dans .test\session du répertoire de travail.
