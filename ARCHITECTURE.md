# Architecture — Mon Nuage Photo et Messagerie

Cette application est une interface Photos & Messagerie de l'écosystème Mon Univers. Mon Univers reste l'unique système d'identité, d'autorisations, de données, de fichiers, de préférences et de sauvegardes.

## Règles non négociables

- Développement sur la branche `prototype/initial-app-shell` uniquement. Ne pas modifier `main`.
- GitHub et Cloudflare uniquement pour le code et la publication. Pas de Vercel ni Netlify.
- Aucun stockage métier dans `localStorage`, IndexedDB ou une base Supabase indépendante.
- Aucun secret fournisseur ni jeton OAuth dans le navigateur.
- Un import n'est annoncé comme réussi qu'après confirmation de l'envoi central et vérification de l'objet.
- Les originaux ne sont jamais remplacés par une version retouchée ou compressée.
- Une classification automatique est une proposition explicable et corrigeable, jamais une vérité forcée.

## Services centraux à réutiliser

- `create-app-session` pour la session inter-applications.
- `app-records` pour les métadonnées et données métier structurées.
- `app-preferences` pour les préférences.
- `app-storage` pour les opérations de fichiers du stockage central.
- `mail-hub` pour la messagerie centralisée.
- `storage_file_index` et `storage_file_replicas` pour le catalogue central des fichiers et l'état de vérification des répliques.

L'espace logique de l'application reste `mon-nuage`, sous le chemin propriétaire/application du stockage central. Aucun bucket, projet Supabase ou schéma parallèle ne doit être créé.

## Audit technique — 6 décembre 2026

Le prototype a un premier client `mon-univers.js` qui :
- vérifie la session Supabase et le droit `app_access` pour le slug `mon-nuage` ;
- envoie les fichiers dans Storage ;
- vérifie le contenu par taille et empreinte SHA-256 ;
- inscrit ensuite des métadonnées dans les anciennes tables `files`, `photo_collections` et `photo_collection_items) ;
- lance une première classification locale à l'import avec Transformers.js / CLIP.

Cette base est utile pour comprendre le flux, mais elle ne peut pas être considérée comme le raccordement final : elle reprend des tables et conventions de l'ancien Mon Nuage, et ses écritures métier ne passent pas encore par le contrat générique `app-records`.

### Blocage central à résoudre avant d'activer les imports

Les sources actuelles de Mon Univers ne sont pas cohérentes sur le nom du bucket :
- la migration centrale `20261205094500_central_storage_single_bucket.sql` définit le bucket privé `mon-univers-private` ;
- `app-storage/index.ts` utilise encore `mon-univers` ;
- le client actuel `mon-univers.js` utilise également `mon-univers` ;
- `register-managed-app/index.ts` prépare en plus un bucket `<slug>-private`, alors que la migration de stockage unique impose un bucket commun.

Le document central de raccordement indique aussi que l'application prototype n'est pas encore inscrite dans `managed_apps`, que son URL Cloudflare n'est pas définie et que son accès n'est pas confirmé. Il ne faut donc ni enregistrer l'application à une URL supposée, ni annoncer la connexion comme opérationnelle, ni contourner les contrôles avec un stockage local.

**Condition préalable :** harmoniser le service central et le client sur le bucket privé unique réellement déployé, confirmer le slug et l'URL Cloudflare définitifs, puis enregistrer l'application et vérifier les droits. Cette correction doit être faite dans le dépôt Mon Univers par une intervention autorisée distincte ; le présent prototype ne doit pas masquer ce défaut.

## Architecture fonctionnelle cible

### Fichiers et import

1. Lire les informations du fichier sur l'appareil sans en modifier l'original.
2. Envoyer l'original vers le stockage privé central dans l'espace logique `mon-nuage`.
3. Vérifier la taille et l'empreinte SHA-256 du fichier distant.
4. Enregistrer le catalogue et les métadonnées via les services centraux.
5. Déclencher l'analyse de contenu après confirmation de l'enregistrement.
6. Recharger la bibliothèque depuis Mon Univers au démarrage : l'interface ne doit pas dépendre d'un tableau en mémoire pour retrouver les contenus.

Les métadonnées propres à cette interface doivent être structurées dans `app_records` (modules distincts pour médias, collections, associations, classification et suivi d'import), avec des clés stables. Les fichiers binaires restent exclusivement dans Storage. Ne pas réutiliser les anciennes tables métier sans validation de leur schéma, de leurs politiques RLS et de leur compatibilité avec l'architecture centrale.

### Classement intelligent des photos

- Classification multi-étiquette : une image peut être à la fois dans plusieurs catégories.
- Animaux : chiens, chats, oiseaux, chevaux et équidés, lapins, petits mammifères, animaux sauvages, poissons et animaux aquatiques, reptiles, insectes et papillons.
- Ajouter paysages, cuisine, bâtiments, véhicules et documents lorsque le modèle fournit une confiance suffisante.
- Distinguer la catégorie générale de l'identification d'un animal précis. Le modèle peut proposer « chien » ou « chat » ; il ne doit pas inventer une race ou une espèce précise lorsque le niveau de confiance est insuffisant.
- Repérer les animaux récurrents comme suggestions de groupes distincts, sans leur attribuer un nom. L'utilisateur peut confirmer, nommer, fusionner ou séparer ces groupes.
- Traiter plusieurs animaux présents dans une même photo sans imposer une catégorie exclusive.
- Enregistrer la version du modèle, les catégories proposées, les scores, la date d'analyse et l'état de validation. Les corrections de l'utilisateur priment sur les propositions automatiques.
- Une analyse incertaine reste « à vérifier » ou « non classée » ; elle ne doit pas polluer les albums.

### Personnes et confidentialité

Le regroupement de visages est une fonction distincte et facultative, soumise à une information claire et à une activation volontaire. Aucune identité ni aucun contact ne sont devinés. Toute association à un contact exige une confirmation explicite. Ne pas stocker de signatures biométriques dans `localStorage` ou IndexedDB ; définir une politique de traitement, d'accès et d'effacement avant d'activer cette fonction. Une alternative sans reconnaissance faciale doit rester disponible.

### Collections, documents et recherche

- Collections persistantes dans Mon Univers, modifiables depuis Photos et depuis la rubrique Collections.
- Dossiers et documents réellement listés, créés, déplacés et téléchargés via les services centraux.
- Recherche par nom, date, type et métadonnées disponibles ; recherche sémantique sur le contenu uniquement quand un index fiable est réellement raccordé.
- Favoris, tris et filtres persistants ; les tris par date utilisent les vraies dates, pas l'ordre d'un tableau temporaire.
- Les personnes, animaux, partages, atelier créatif et conversations ne doivent pas afficher de fonctions fictives : chaque action doit être connectée ou explicitement indiquée comme indisponible.

## Ordre de réalisation

1. Résoudre et vérifier le raccordement central (registre, URL, droits, bucket unique, lecture/écriture).
2. Remplacer les écritures métier héritées par les services centraux validés et charger la bibliothèque depuis Mon Univers.
3. Rendre collections, favoris, dossiers et métadonnées persistants.
4. Fiabiliser le classement multi-étiquette et le déclenchement automatique après import vérifié.
5. Construire les groupes d'animaux récurrents et la recherche sur les métadonnées confirmées.
6. Concevoir séparément la fonction Personnes avec ses protections de confidentialité.
7. Tester les parcours réels sur la branche prototype.
8. Une fois les fonctions intuitives validées, effectuer le relooking complet.

## Sécurité et limites

Les intégrations Google Photos, Photos iCloud, WhatsApp, Messenger, Messages et iMessage doivent respecter les exports et API officiels de chaque fournisseur. Les données non accessibles par API nécessiteront un export manuel officiel. Les originaux, dates, contacts, pièces jointes, doublons et état de migration doivent être préservés et suivis.

L'enregistrement des appels et conversations n'est envisageable qu'avec information visible, consentement des participants, conformité légale et compatibilité de la plateforme.

Aucune connexion, synchronisation, migration ou analyse n'est déclarée terminée sans test réel concluant.
