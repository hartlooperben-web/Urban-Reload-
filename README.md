# Urban Reload Wiki — GitHub Pages edition

This is the original Urban Reload Wiki React interface adapted to GitHub Pages. It does not use Netlify or a hosted application backend.

## Deploy
1. Upload the contents of this ZIP to the root of `hartlooperben-web/Urban-Reload-` on branch `main`.
2. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. The included workflow builds and publishes the site on every push to `main`.

## Admin publishing
The Admin login uses a GitHub fine-grained personal access token. Create a token restricted to the `Urban-Reload-` repository with **Contents: Read and write** permission. Enter the token in the password field on the Admin login screen. The token is held in session storage in that browser tab and is not included in the public source files. Sign out to clear it.

Edits to Weapons, Attachments, Value List and News are committed to the matching JSON file in `data/`, making the changes visible to all visitors after GitHub Pages refreshes the data. Keep the token private. GitHub Pages is static: visitor registration and private account management are not available in this edition; repository collaborators should be managed in GitHub.

## Data files
- `data/weapons.json`
- `data/attachments.json`
- `data/value-items.json`
- `data/news.json`
