# Mon Nuage — socle mobile Android et iOS

## Décision d'architecture

Mon Nuage conserve une seule interface web et une seule identité gérée par Mon Univers. Les applications mobiles Android et iOS utiliseront un conteneur natif commun (Capacitor envisagé), avec des adaptateurs de plateforme pour les fonctions autorisées par chaque système.

- Mon Univers reste l'autorité d'identité, de session et d'accès.
- Mon Nuage conserve ses données applicatives dans Supabase et ne crée pas de compte secondaire.
- Les autorisations sont demandées au moment d'utiliser la fonction concernée, jamais toutes au premier lancement.
- Les événements de communication sont journalisés comme intentions tant que le système natif ou le fournisseur n'a pas confirmé le résultat.
- Les données privées du téléphone ne sont jamais mises en cache par le service worker.

## Pont JavaScript

`assets/native-communications.js` expose `window.MonNuageNative` :
- `platform()`
- `capabilities()`
- `requestPermissions(permissions)`
- `openDialer(phone)`
- `composeSms({ phone, body })`

Le pont détecte le plugin Capacitor `MonNuageCommunications`. En son absence, il se limite au mode navigateur et ouvre les composeurs `tel:` et `sms:`. Il ne simule aucun accès natif.

## Capacités et limites par plateforme

| Fonction | Android natif | iOS natif |
|---|---|---|
| Ouvrir le composeur d'appel | Oui | Oui |
| Ouvrir le composeur SMS | Oui | Oui |
| Envoyer un SMS en arrière-plan | Selon rôle SMS par défaut, permissions et règles Google Play | Non via API publique générale |
| Lire les SMS entrants | Permissions et rôle SMS par défaut requis ; distribution fortement encadrée | Non via API publique |
| Lire l'historique des appels | Permission dédiée et politique de distribution Google Play | Pas d'API publique générale |
| Contacts | Avec permission explicite | Avec permission explicite et accès limité possible |
| Notifications | Oui, avec autorisation système | Oui, avec autorisation système |

## Contrat du plugin natif à implémenter

Le plugin `MonNuageCommunications` doit fournir :
- `getCapabilities()` : renvoie uniquement les capacités réellement disponibles sur l'appareil.
- `requestPermissions({ permissions })` : demande une permission précise et renvoie les résultats par permission.
- `openDialer({ phone })` : ouvre le composeur ; ne prétend pas que l'appel a abouti.
- `composeSms({ phone, body })` : ouvre le composeur ; ne prétend pas que le SMS a été envoyé.
- Les événements confirmés, quand la plateforme les autorise, doivent être transmis à Supabase via une session Mon Univers valide et avec un identifiant d'événement idempotent.

## Sécurité et validation avant activation

1. Créer les projets natifs Android et iOS et leurs configurations de signature.
2. Implémenter le plugin séparément pour Android et iOS, avec les limites ci-dessus.
3. Vérifier les permissions, les déclarations de confidentialité et les règles de distribution Google Play / App Store.
4. Tester sur appareils réels : connexion SSO Mon Univers, expiration de session, refus/révocation de permissions, appels, composeur SMS et reprise après retour de l'application.
5. Ne jamais présenter un brouillon comme envoyé, ni une ouverture du composeur comme un appel terminé.

À ce stade, le pont JavaScript est un contrat d'intégration et un repli web. Les modules natifs et les tests sur appareils réels restent à réaliser.
