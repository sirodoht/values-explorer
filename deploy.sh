#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

files=(index.html style.css app.js share.js icons.js values.js landscape.svg logo.svg valuescardsort_0.pdf)
for file in app.js share.js icons.js values.js; do
    node --check "$file"
done

# Publish only the public files. Caddy configuration is installed separately.
COPYFILE_DISABLE=1 tar --format=ustar -cf - "${files[@]}" | ssh root@01z.io '
    set -eu
    site=/var/www/values-explorer
    install -d -m 0755 -o deploy -g www-data "$site"
    runuser -u deploy -g www-data -- tar -xf - -C "$site" --no-same-owner
'
