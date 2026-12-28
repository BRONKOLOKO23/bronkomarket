# Consignes pour l'IA qui installe la mise à jour sur le VPS

**Le code à la racine de ce dépôt est une vieille version. Ne le déployez pas : il remplacerait le vrai site bronkomarket.com.**
Seul le dossier `design-21/` est à installer. Branche : `claude/cool-darwin-yfmton`.

## Installer

1. Sur le VPS, trouver le dossier public du vrai site : celui dont `index.html` charge `bronko20.css`.
2. Lancer `sudo bash install.sh` (depuis `design-21/`). Si plusieurs dossiers sont trouvés, le script s'arrête : relancer avec le bon chemin, `sudo bash install.sh /chemin/du/dossier`.

Le script télécharge les 3 fichiers, garde une copie datée de `index.html`, puis ajoute 2 lignes :

- `<link rel="stylesheet" href="bronko21.css?v=…" data-design="21">`, juste avant `</head>`, donc après tous les autres styles ;
- `<script src="bronko21.js?v=…" defer data-design="21"></script>`, juste avant `</body>`.

Si `index.html` est fabriqué par le serveur ou par un outil de construction, mettre ces 2 lignes dans le modèle d'origine et les 3 fichiers à côté de `bronko20.css`.
Ne modifier ni le serveur, ni la base de données, ni `.env`, ni les paiements.

## Vérifier

- `https://bronkomarket.com/bronko21.css`, `/bronko21.js` et `/bronko-hero-v1.webp` répondent 200. Sinon, regarder si le serveur a une liste de fichiers autorisés ou un cache.
- L'accueil montre un grand panneau bleu avec un B en 3D, puis le catalogue tout de suite après.
- Sur téléphone, rien ne dépasse sur le côté. Une fiche produit et le panier s'ouvrent. Ne pas passer de vraie commande.
- Sur téléphone, le bouton de devise est dans l'en-tête et les menus langue et devise s'ouvrent juste en dessous.
- `/avis` montre les avis tout de suite. La recherche affiche les prix en entier et des textes en français.

Retour en arrière : `sudo bash install.sh --undo`.

## À corriger dans le vrai code (`parity.js`)

Le panier affiche deux totaux différents : `openCart()` (`app.js`) ajoute les frais de service, `estimates()` (`parity.js`) les oublie.
Le design 21 cache le deuxième total dans le cas simple. Il reste le cas avec code affilié, rabais de quantité, livraison, taxe ou solde.

1. Lire d'abord sur le serveur comment le montant final est calculé : c'est lui qui fait foi (frais avant ou après taxe et livraison, rabais de bienvenue, points, frais ou non sur le solde).
2. Faire suivre exactement la même formule à `estimates()`, avec une ligne « Frais de service ».
3. Afficher un seul total, égal au montant vraiment demandé au client. Ne pas changer le montant demandé.

## Sécurité

Ce dépôt est public. Ne jamais y envoyer `.env`, `data/`, clés, mots de passe, commandes ou informations de clients.
