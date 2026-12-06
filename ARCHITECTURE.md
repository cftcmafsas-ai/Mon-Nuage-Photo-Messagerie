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

- Authentification et transfert de session depuis Mon Univers, avec contrôle du droit `app_access`.
- `app_records` pour les associations et marqueurs métier propres à l'application.
- `app_preferences` pour les préférences propres à l'application.
- `app-storage` pour les opérations de fichiers du stockage central.
- `central-contacts` et `central_contacts` pour le carnet d'adresses partagé.
- `mail-hub` uniquement pour les e-mails ; il ne fournit pas la messagerie instantanée.
- `storage_file_index` et `storage_file_replicas` pour le catalogue central des fichiers et l'état de vérification des répliques.

L'espace logique de l'application reste `mon-nuage`, sous le chemin propriétaire/application du stockage central. Aucun bucket, projet Supabase ou schéma parallèle ne doit être créé.

## Audit technique — 6 décembre 2026

Le client `mon-univers.js` réalise actuellement :
- l'authentification centrale et le contrôle de `app_access` pour le slug `mon-nuage` ;
- l'envoi des originaux dans le bucket central `mon-univers` ;
- une vérification de taille et d'empreinte SHA-256 après envoi ;
- l'inscription dans le catalogue central `storage_file_index` et le suivi `storage_file_replicas` ;
- une première analyse d'images locale dans le navigateur, avec propositions de catégories animales et générales ;
- la lecture de la bibliothèque, des collections manuelles, des catégories automatiques et des favoris depuis les tables existantes.

L'interface recharge maintenant les fichiers après la fin de l'authentification, persiste les collections et associations manuelles, conserve les favoris et exploite les catégories automatiques pour la recherche. Les dates EXIF `DateTimeOriginal` / `CreateDate` sont lues quand elles existent et conservées dans les métadonnées du catalogue ; en leur absence, le tri retombe sur la date de modification ou d'importation. Il ne faut donc pas présenter la date d'importation comme une date de prise de vue.

**Limites restantes :** les métadonnées métier utilisent encore les tables historiques `files`, `photo_collections` et `photo_collection_items`, et non le contrat générique `app-records`. Les dossiers restent partiels, les partages et les conversations internes ne sont pas encore raccordés, et les imports fournisseurs ne sont pas encore des parcours guidés complets. Le carnet de contacts, les associations manuelles photo-contact, les groupes de visages facultatifs et la comparaison visuelle avancée sont présents dans le prototype. La classification CLIP reste une aide de classement à confirmer, pas une reconnaissance garantie ni une identification individuelle.

### Raccordement du prototype

Le client et la fonction centrale `app-storage` utilisent le bucket `mon-univers`. Le code du prototype vérifie le compte connecté et le droit `app_access` pour `mon-nuage`. Les dernières versions de la branche ont passé les contrôles de syntaxe et les déploiements Cloudflare Pages.

**Limite de test :** l'origine officielle `mon-nuage.rodolphetorrestirado.com` est autorisée par le CORS central. L'origine d'aperçu Cloudflare `pages.dev` ne l'est pas actuellement ; un déploiement statique réussi ne prouve donc pas que les appels Edge fonctionnent depuis l'aperçu. Le test complet doit se faire sur le domaine officiel autorisé ou après ajout de l'origine d'aperçu exacte dans Mon Univers et redéploiement des fonctions concernées. Aucun CORS générique `pages.dev` n'est ajouté.

## État du prototype après le lot de travail du 6 décembre 2026

### Déjà présent dans la branche de test
- Connexion centrale et contrôle du droit d'accès avant tout import.
- Stockage des originaux dans le bucket privé commun, vérification SHA-256 et inscription dans le catalogue central.
- Rechargement de la médiathèque après authentification, sans dépendre uniquement du tableau en mémoire.
- Création de collections, association/retrait de médias et favoris persistés dans les tables existantes.
- Détection des doublons exacts par empreinte SHA-256 pour les nouveaux imports ; aucun original existant n'est écrasé.
- Conservation de l'arborescence relative lors de l'import d'un dossier.
- Lecture des dates EXIF quand disponibles, avec repli sur la date de modification puis la date d'importation.
- Première classification multi-étiquette et recherche sur les catégories déjà enregistrées.
- Affichage des documents réellement importés et des dossiers issus d'un import de répertoire.

### Fonctionnalités récupérées et adaptées depuis l'ancien Mon Nuage

Les fonctions ci-dessous ont été reprises dans le prototype sous une forme compatible avec Mon Univers. Les fichiers historiques n'ont pas été copiés aveuglément lorsque leur code dépendait de l'ancienne authentification ou de l'ancien stockage.

- **Classement automatique** : logique de catégories animales et générales reprise dans `mon-univers.js`, avec analyse multi-zones et enregistrement des catégories dans les collections centrales.
- **Personnes et visages** : analyse facultative locale, consentement explicite, groupes de visages proposés, aperçu et association manuelle à un contact ; les signatures biométriques ne quittent pas la mémoire vive de la session.
- **Photos et contacts** : associations photo-contact persistées dans Mon Univers, ajout/retrait manuel, contacts vCard avec adresses et liens multiples, pagination du carnet, détection et fusion contrôlée des doublons.
- **Import avec suivi** : progression par fichier, compteur des réussites/doublons/échecs, verrouillage des sélecteurs, relance des seuls fichiers en échec et relecture finale de la bibliothèque centrale. Les doublons sont ignorés sans recharger toute la bibliothèque à chaque fichier.
- **Recherche intuitive** : recherche réelle dans les noms de fichiers, dates, catégories automatiques, collections et contacts associés ; filtres rapides Personnes, Animaux, Dates, Documents et Collections. Les lieux et conversations ne sont pas annoncés comme indexés tant que leurs métadonnées et services ne sont pas raccordés.
- **Portraits de contacts** : une photo déjà présente dans Mon Univers peut être choisie comme portrait de la fiche. Seul l'identifiant du fichier central est conservé dans les préférences centrales Mon Univers, indexé par l'identifiant du contact ; aucune copie Base64 ni colonne supplémentaire n'est créée dans le carnet.
- **Actions de contact** : liens HTTPS vérifiés manuellement, recherche de profils publics et lien WhatsApp construit à partir d'un numéro international confirmé ; aucun compte ni numéro n'est prétendu vérifié par le service.
- **Recherche de contacts** : module `assets/contact-search.js` repris et activé pour les sélecteurs de contacts et de groupes de visages, avec recherche clavier et suggestions accessibles.
- **Comparaison visuelle** : empreinte SHA-256, empreinte perceptuelle, dimensions, netteté indicative et métadonnées EXIF ; les ressemblances restent des propositions, aucune suppression automatique ; export du rapport CSV ajouté.
- **Collections et documents** : collections isolées du contenu historique, favoris des médias et documents, navigation paginée, création de dossiers, déplacement, renommage, aperçu et téléchargement raccordés aux fonctions centrales disponibles.
- **Apparence des dossiers** : choix de symboles et de couvertures de dossiers récupéré ; les symboles et les références aux photos de couverture sont enregistrés dans les préférences centrales Mon Univers, jamais dans `localStorage`.

Les modules historiques d'authentification, de stockage, de synchronisation Google Drive/USB, de cache temporaire et de gestion de session ne doivent pas être importés tels quels : ils utilisent l'ancien modèle technique et risqueraient de recréer un stockage ou une identité parallèles. Les fonctions de messagerie électronique de l'ancien site (`central-mail.js`) ne constituent pas une messagerie instantanée et ne remplacent pas le futur service de conversations de Mon Univers.

### Isolation des données historiques
Le nouveau carnet passe exclusivement par le service `central-contacts` et la table `central_contacts` de Mon Univers. Il ne lit pas l'ancienne table `photo_contacts` de Mon Nuage ; les anciennes fiches ne sont donc pas importées dans ce prototype.



La table centrale `photo_collections` ne possède pas de colonne `app_slug` et contient déjà des collections de l'ancien Mon Nuage. Le prototype ne doit donc pas lire toutes ses lignes. Chaque collection créée, catégorie automatique et groupe de visages reçoit désormais un marqueur dans `app_records`, limité à `app_slug=mon-nuage` et à son module. Les listes du prototype ne retournent que les identifiants marqués par lui. Les anciennes catégories et les anciens groupes ne sont pas repris. Les albums utilisateur utilisent le type de base `custom` (type autorisé par le schéma), avec un marqueur de rôle album, au lieu de la valeur `album` non autorisée par la contrainte SQL.

### Messagerie instantanée : constat et architecture nécessaire

L'audit du schéma central ne révèle pas de tables de conversations entre utilisateurs. `mail_messages` appartient à la messagerie électronique ; `ai_conversations` et `ai_messages` appartiennent à l'assistant IA. Aucun de ces ensembles ne doit être détourné pour fabriquer un faux chat.

Le service de conversations doit donc être conçu comme une nouvelle fonction centrale Mon Univers, avec au minimum : conversations et participants, messages, pièces jointes autorisées via le stockage central, états envoyé/reçu/lu, notifications, signalisation d'appels et consentements individuels avant tout enregistrement. Les autorisations doivent être vérifiées côté serveur pour chaque membre et chaque pièce jointe. Les enregistrements éventuels doivent rester impossibles tant que tous les participants n'ont pas été clairement informés et n'ont pas consenti. Aucun stockage local parallèle ni faux échange de démonstration ne doit être présenté comme une messagerie opérationnelle.

### Déploiement et accès central

Le déploiement Cloudflare Pages du prototype est validé. Le domaine officiel `mon-nuage.rodolphetorrestirado.com` figure dans la liste CORS de Mon Univers. Le domaine d'aperçu `*.pages.dev`, lui, n'y figure pas actuellement : le chargement statique peut réussir alors que les appels aux fonctions Edge `app-storage` et `central-contacts` sont refusés depuis cet aperçu. Le test fonctionnel complet doit donc utiliser le domaine officiel autorisé, ou faire ajouter l'origine d'aperçu exacte dans Mon Univers puis redéployer les fonctions concernées. Aucun élargissement CORS global ni origine générique `pages.dev` n'est ajouté.

### Modules historiques volontairement écartés

Les modules suivants ont été examinés mais ne sont pas copiés tels quels, car ils reposent sur l'ancien modèle technique, doublonnent des fonctions déjà intégrées ou ne répondent pas au besoin actuel :

- `central-auth.js`, `central-storage.js`, `central-preferences.js`, `drive.js` et `sync-usb.js` : ancienne couche d'authentification, de stockage ou de synchronisation ; Mon Univers reste l'unique service central.
- `files.js`, `document-local.js`, `duplicate-resolution.js` et `collections-browser.js` : dépendances à l'ancien carnet, à d'anciennes tables, RPC et composants de stockage ; seules les fonctions pertinentes sont réécrites autour des API centrales disponibles.
- `contact-details.js` : les portraits Base64 enregistrés dans l'ancienne table photo_contacts ne sont pas repris ; les portraits du prototype pointent vers des photos déjà stockées dans Mon Univers.
- `folder-covers.js` et `folder-symbols.js` : préférences `localStorage` écartées au profit des préférences centrales.
- `central-mail.js` : messagerie électronique, et non messagerie instantanée ; elle ne doit pas être présentée comme une fonction de chat.
- `auto-collections.js` : ancien classificateur plus général ; le classificateur multi-zones actuel reconnaît davantage de catégories animales et visuelles.
- Les modules d'apparence et de raccourcis redondants ne sont pas importés : l'interface actuelle est déjà construite autour du nouveau design clair.

### Travaux fonctionnels restants
1. Valider le parcours de bout en bout avec les Edge Functions centrales existantes, l'authentification et les droits depuis le domaine autorisé.
2. Migrer les métadonnées métier des tables historiques vers `app-records` après validation des contrats et des politiques RLS.
3. Compléter la gestion documentaire : pagination, renommage des dossiers, organisation avancée et aperçus adaptés aux formats.
4. Construire la messagerie interne réelle : conversations, contacts, pièces jointes, notifications, appels et règles de consentement pour tout enregistrement.
5. Construire les partages et permissions réels, et relier les documents et médias aux conversations.
6. Compléter les groupes d'animaux récurrents avec validation, renommage, fusion et séparation ; distinguer ces groupes des simples catégories d'espèces.
7. Valider sur appareils réels la fonction Personnes facultative : analyse locale des visages après consentement, groupes proposés sans nom automatique, association à un contact uniquement après confirmation. Les signatures biométriques restent en mémoire vive pendant la session et ne sont ni stockées durablement ni envoyées à Mon Univers. Les associations photo-groupe et le contact confirmé sont conservés, mais la comparaison automatique avec ces références n'est pas persistante après fermeture ; une reconstitution temporaire est maintenant tentée depuis les photos des groupes déjà associés manuellement à un contact, uniquement lorsqu'une photo de référence contient un seul visage détecté. Les cas ambigus restent bloqués et demandent une validation ou une nouvelle référence ; aucune reconnaissance continue n'est promise sans cette étape.
8. Étendre la recherche actuelle aux métadonnées de lieux autorisées et aux conversations lorsque le service de messagerie sera disponible.
9. Ajouter les parcours de migration documentés pour Google Photos, Photos iCloud, WhatsApp, Messenger et Messages/iMessage, en respectant les exports et API officiels.
10. Exécuter les tests de bout en bout sur l'adresse Cloudflare de test et corriger tous les défauts avant de commencer le relooking.

La priorité actuelle est la fiabilité fonctionnelle et le raccordement central, pas un nouveau relooking. Les fonctions absentes doivent rester clairement signalées ; aucune carte statique ne doit laisser croire qu'un service est opérationnel.

## Architecture fonctionnelle cible

### Fichiers et import

1. Lire les informations du fichier sur l'appareil sans en modifier l'original.
2. Envoyer l'original vers le stockage privé central dans l'espace logique `mon-nuage`.
3. Vérifier la taille et l'empreinte SHA-256 du fichier distant.
4. Enregistrer le catalogue et les métadonnées via les services centraux.
5. Déclencher l'analyse de contenu après confirmation de l'enregistrement.
6. Recharger la bibliothèque depuis Mon Univers au démarrage : l'interface ne doit pas dépendre d'un tableau en mémoire pour retrouver les contenus.

Cible : structurer les métadonnées propres à l'application dans `app_records` avec des clés stables et des modules distincts. État actuel : les fichiers et leurs dates restent catalogués dans `files` et `storage_file_index` ; les collections et catégories utilisent `photo_collections` et `photo_collection_items`, isolés par marqueurs `app_records` propres au prototype ; les préférences utilisent `app_preferences`. Les fichiers binaires restent exclusivement dans Storage. Toute migration ultérieure doit préserver les politiques RLS et être testée avant suppression des anciennes tables.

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

Le regroupement de visages est une fonction distincte et facultative, soumise à une information claire et à une activation volontaire. Aucune identité ni aucun contact ne sont devinés. Toute association à un contact exige une confirmation explicite. Ne pas stocker de signatures biométriques dans `localStorage`, `sessionStorage` ou IndexedDB. Le prototype garde les signatures uniquement en mémoire vive pendant la session ; elles disparaissent à la fermeture ou au rechargement. Les groupes et associations confirmées, sans signature biométrique, sont enregistrés dans Mon Univers. Une alternative sans reconnaissance faciale doit rester disponible.

### Collections, documents et recherche

- Collections persistantes dans Mon Univers, modifiables depuis Photos et depuis la rubrique Collections.
- Dossiers et documents réellement listés, créés, déplacés et téléchargés via les services centraux.
- Recherche par nom, date, type et métadonnées disponibles ; recherche sémantique sur le contenu uniquement quand un index fiable est réellement raccordé.
- Favoris, tris et filtres persistants ; les tris par date utilisent les vraies dates, pas l'ordre d'un tableau temporaire.
- Les personnes, animaux, partages, atelier créatif et conversations ne doivent pas afficher de fonctions fictives : chaque action doit être connectée ou explicitement indiquée comme indisponible.

## Ordre de réalisation

1. Stabiliser le relooking visuel et l'ergonomie sur la branche prototype, sans modifier `main`.
2. Résoudre et vérifier le raccordement central (registre, URL, droits, bucket unique, lecture/écriture).
3. Remplacer les écritures métier héritées par les services centraux validés et charger la bibliothèque depuis Mon Univers.
4. Rendre collections, favoris, dossiers et métadonnées persistants.
5. Fiabiliser le classement multi-étiquette et le déclenchement automatique après import vérifié.
6. Construire les groupes d'animaux récurrents et la recherche sur les métadonnées confirmées.
7. Concevoir séparément la fonction Personnes avec ses protections de confidentialité.
8. Construire la messagerie et les partages réels, puis les imports externes et les appels compatibles.
9. Tester les parcours réels sur la branche prototype avant toute publication.

## Sécurité et limites

Les intégrations Google Photos, Photos iCloud, WhatsApp, Messenger, Messages et iMessage doivent respecter les exports et API officiels de chaque fournisseur. Les données non accessibles par API nécessiteront un export manuel officiel. Les originaux, dates, contacts, pièces jointes, doublons et état de migration doivent être préservés et suivis.

L'enregistrement des appels et conversations n'est envisageable qu'avec information visible, consentement des participants, conformité légale et compatibilité de la plateforme.

Aucune connexion, synchronisation, migration ou analyse n'est déclarée terminée sans test réel concluant.
