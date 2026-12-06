# Mon Nuage Photo et Messagerie

Interface unifiée de consultation et d'utilisation des espaces Photos et Messagerie, raccordée à Mon Univers.

[(https://99bf5d1b.mon-nuage-photo-messagerie.pages.dev/)](https://prototype-initial-app-shell.mon-nuage-photo-messagerie.pages.dev)
## Règles essentielles

- Mon Univers est l'unique cerveau, système d'identité, autorisations, stockage et gestion.
- Cette interface ne crée ni base de données, ni bucket, ni stockage métier autonome.
- Toute lecture ou écriture persistante passe par les services centraux authentifiés et le registre d'applications Mon Univers.
- Les espaces Photos et Messagerie restent cloisonnés selon leurs autorisations centrales ; le partage entre eux est explicite et autorisé.
- Les intégrations externes utilisent uniquement les API/OAuth officiels et leurs capacités réellement disponibles.
- Aucun secret ou jeton ne doit être placé dans le code client ou dans GitHub.
- GitHub + Cloudflare uniquement ; aucun Vercel ni Netlify.

## État initial

Dépôt nouvellement créé. Le prototype sera développé sur une branche de test distincte de `main`. Aucune donnée ancienne ne sera migrée ou supprimée sans inventaire, tests et autorisation explicite.

## Aperçu Cloudflare

La branche `prototype/initial-app-shell` est réservée aux déploiements de prévisualisation Cloudflare Pages. La branche `main` reste la branche de production et ne doit pas être modifiée ni remplacée lors des essais du prototype.
Déploiement de prévisualisation Cloudflare du prototype initial.
