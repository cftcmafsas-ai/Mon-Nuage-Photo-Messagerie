# Règle générale obligatoire — Mon Univers

Mon Univers est l'unique centre d'identité, de sessions, de permissions, de données, de fichiers, de paramètres et de sauvegardes. Tous les outils fonctionnels sont des interfaces spécialisées connectées à ce centre.

Les sept outils :
1. Mon Nuage — Messages et Documents (`mon-nuage`)
2. Ma Gestion Web (`ma-gestion-web`)
3. Mon Univers TV (`mon-univers-tv`)
4. Ma Musique (`ma-musique`)
5. Espace Créatif (`espace-creatif`)
6. GoPro (`go-pro`)
7. Guérisseur de l'Âme (`guerisseur-de-lame`)

Un seul projet Supabase central : `lsvfgknxxbhpsgptfxwt`. Un seul bucket privé central : `mon-univers`, avec cloisonnement par utilisateur et slug applicatif. Aucun bucket, projet, compte ou base autonome. Les droits sont accordés au moindre privilège. Les caches locaux sont temporaires et reconstructibles.

Choisir des solutions modernes, légères, rapides et maintenables. Réutiliser les services centraux, éviter les dépendances redondantes, les doubles chargements et les attentes artificielles. Les secrets fournisseurs restent côté serveur. Les déploiements se font par GitHub et Cloudflare uniquement.
