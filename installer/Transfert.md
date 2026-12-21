# Raconte-moi ! · @version@

Livraison personnelle Windows x64, réservée à David. Après la recette indépendante de Dot et son GO, David seul transfère le dossier. Aucune publication.

1. Vérifier les empreintes des trois fichiers avec SHA256SUMS.txt, par exemple avec `Get-FileHash` dans PowerShell. En cas de différence, arrêter.
2. Fermer Raconte-moi ! puis ouvrir **@setup@**. Le Setup privé est non signé. Respecter les protections Windows. Si le système bloque le fichier, interrompre et signaler le message.
3. Suivre l’assistant français. L’installation est réservée au compte courant, dans `%LOCALAPPDATA%\Programs\Raconte-moi`. .NET est intégré. Si WebView2 Evergreen manque, installer ou réparer le runtime depuis la page Microsoft indiquée par le Setup puis recommencer.
4. Laisser **Lancer Raconte-moi !** coché et cliquer sur **Terminer** pour ouvrir l’atelier. Sinon utiliser le raccourci **Raconte-moi !** du menu Démarrer. Les installations silencieuses ne lancent rien.
5. Contrôler dans F1 → Version la version @version@ et la révision `@revision@`.

Ctrl + S permet de conserver un tableau éditable en local. Ctrl + O le rouvre avec un cadrage recalculé. Le brouillon et le secours sont dans `%LOCALAPPDATA%\McSkys\Raconte-moi`. Enregistrer séparément les idées à garder.

Les notices sont dans F1 → Version et dans le dossier installé. Les journaux sont dans `%LOCALAPPDATA%\McSkys\Logs\Raconte-moi`. F1 → Outils permet de préparer un signalement manuel sans envoi automatique.

Pour désinstaller, fermer l’application et choisir Raconte-moi ! dans les applications installées de Windows. Les documents, préférences, journaux et données de récupération restent sur le poste. WebView2 est partagé et conservé.
