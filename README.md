# Ma Boutique — Site e-commerce statique (gratuit)

## Déploiement gratuit (domiciliation = hébergement + sous-domaine gratuit)
- **GitHub Pages** (gratuit) : crée un dépôt, ajoute ces fichiers, puis `Settings > Pages > Deploy from branch`.
  - URL gratuite: `https://votrepseudo.github.io/nom-du-projet/`
- **Netlify** (gratuit) : glisser-déposer le dossier. URL gratuite du type `https://votre-boutique.netlify.app`.
- **Cloudflare Pages** (gratuit) : connecter le repo Git, build automatique.
- (Option) Ajouter un **nom de domaine** gratuit en `.pages.dev` / `.netlify.app` ou relier un domaine personnel.

## Paiement & prise de commande
- Par défaut, le bouton *Commander* ouvre **WhatsApp** avec le récapitulatif (paiement à la livraison recommandé).
- Configurez votre numéro dans `app.js` (CONFIG.whatsappNumber) et l'email (CONFIG.supportEmail).
- Vous pouvez aussi intégrer **EmailJS** ou **Formspree** si vous préférez l'email.

## Modifier les produits
- Fichier `products.json`. Champs: `id`, `name`, `price`, `category`, `image`, `tags`, `pop`, `description`.
- Ajoutez vos photos dans `assets/` et mettez le bon chemin d'image.

## Expédition
- Dans le panier, 3 options simples: *À définir*, *Local*, *National*. Ajustez les tarifs dans `app.js` (shippingPresets).

## Légal
- Ajoutez vos mentions légales & CGV selon vos produits et votre pays.

Bonnes ventes !
