# Architecture — Mon Nuage Photo et Messagerie

Cette application est une interface unifiée pour les espaces Photos et Messagerie. Mon Univers reste l'unique système d'identité, d'autorisations, de données, de fichiers, de préférences et de sauvegardes.

## Services centraux à réutiliser
- `create-app-session` pour la session temporaire inter-applications.
- `app-records` pour les données structurées.
- `app-preferences` pour les préférences.
- `app-storage` pour les fichiers du bucket central `mon-univers`.
- `mail-hub` pour la messagerie centralisée.

## Avant activation des données
Le dépôt est encore un prototype. L'application n'est pas encore inscrite dans `managed_apps`, son URL Cloudflare n'est pas définie et son droit d'accès central n'est pas confirmé. Aucun appel de lecture ou d'écriture métier n'est donc activé.

Étapes obligatoires : confirmer le sous-domaine Cloudflare, définir le slug central et les frontières d'accès Photos/Messagerie, enregistrer l'application depuis Mon Univers, vérifier les origines CORS, puis tester session, droits, lecture et écriture. La fonction actuelle `register-managed-app` crée aussi un bucket nommé `<slug>-private`, tandis que `app-storage` utilise le bucket partagé `mon-univers` : cette différence d'architecture doit être clarifiée avant l'enregistrement. Ne pas créer de bucket ni de stockage ici.

## Sécurité
Aucun secret ou jeton dans le dépôt. Aucun mot de passe tiers collecté. Aucun `localStorage`, `IndexedDB` ou cache persistant métier. Les interactions de prototype restent temporaires et ne sont jamais présentées comme enregistrées. Les reconnaissances de personnes et d'animaux sont des suggestions à confirmer. L'enregistrement d'appels nécessite conformité légale, règles de plateforme et consentement explicite.

## Références
Dépôt Mon Univers : `ARCHITECTURE-MON-UNIVERS.md`, `REGLE-GENERALE-MON-UNIVERS.md`, `docs/RACCORDEMENT-APPLICATIONS-MON-UNIVERS.md`. Ancien Mon Nuage : référence fonctionnelle en lecture seule. NAVE Navigation : référence visuelle uniquement.
