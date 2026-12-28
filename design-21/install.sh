#!/usr/bin/env bash
# Installe (ou retire) le design 21 sur le vrai site BronkoMarket. À lancer sur le VPS.
#   bash install.sh             installe     (trouve le dossier du site tout seul)
#   bash install.sh --undo      revient à l'ancien design
#   bash install.sh /chemin     si le dossier public est ailleurs
# Ne touche ni aux commandes, ni aux paiements, ni à la base de données. Ne redémarre rien.
set -euo pipefail
BASE="https://raw.githubusercontent.com/BRONKOLOKO23/bronkomarket/${DESIGN_REF:-claude/cool-darwin-yfmton}/design-21"
FILES="bronko21.css bronko21.js bronko-hero-v1.webp"
UNDO=0; DIR=""
for a in "$@"; do [ "$a" = "--undo" ] && UNDO=1 || DIR="$a"; done
if [ -z "$DIR" ]; then
  mapfile -t FOUND < <(find ${SEARCH_IN:-/opt /var/www /srv /home /root} \( -name node_modules -o -name .git -o -iname '*backup*' -o -iname '*sauvegarde*' \) -prune -o -name index.html -type f -print 2>/dev/null | while read -r f; do grep -q 'bronko20\.css' "$f" && dirname "$f"; done || true)
  [ "${#FOUND[@]}" -eq 1 ] || { echo "J'ai trouvé ${#FOUND[@]} dossier(s) possible(s) :"; printf '  %s\n' "${FOUND[@]}"; echo "Relance avec le bon dossier : bash install.sh /chemin/du/dossier"; exit 1; }
  DIR="${FOUND[0]}"
fi
PAGE="$DIR/index.html"
grep -q 'bronko20\.css' "$PAGE" || { echo "Ce n'est pas la page BronkoMarket : $PAGE"; exit 1; }
if [ "$UNDO" = 1 ]; then
  sed -i '/data-design="21"/d' "$PAGE"
  echo "Ancien design remis. ($PAGE)"; exit 0
fi
TMP="$(mktemp -d)"
for f in $FILES; do curl -fsSL "$BASE/$f" -o "$TMP/$f"; [ -s "$TMP/$f" ]; done
SAVE="$PAGE.avant-21-$(date +%Y%m%d-%H%M%S)"
cp -p "$PAGE" "$SAVE"
for f in $FILES; do cp "$TMP/$f" "$DIR/$f"; chmod 644 "$DIR/$f"; chown --reference="$PAGE" "$DIR/$f" 2>/dev/null || true; done
V="$(cat $(printf "$TMP/%s " $FILES) | sha1sum | cut -c1-8)"
sed -i '/data-design="21"/d' "$PAGE"
sed -i "s#</head>#\n<link rel=\"stylesheet\" href=\"bronko21.css?v=$V\" data-design=\"21\">\n</head>#; s#</body>#\n<script src=\"bronko21.js?v=$V\" defer data-design=\"21\"></script>\n</body>#" "$PAGE"
[ "$(grep -c 'data-design="21"' "$PAGE")" = 2 ] || { cp -p "$SAVE" "$PAGE"; echo "Problème : page remise comme avant."; exit 1; }
echo "C'est installé dans $DIR"
echo "Copie de l'ancienne page : $SAVE"
