# Urban Reload Wiki — GitHub Pages edition

This edition keeps the original Admin Panel and uses GitHub Pages only. It does not use Netlify or Supabase.

## Publish
1. Extract this ZIP.
2. Upload **all files and folders inside the ZIP** to the root of `hartlooperben-web/Urban-Reload-` on branch `main`, replacing the older versions when GitHub asks.
3. Keep GitHub Pages set to **GitHub Actions**. The included workflow deploys on push.

## Images and data
- 30 weapon images: `public/images/weapons/`
- 30 attachment images: `public/images/attachments/`
- Weapon data: `data/weapons.json`
- Attachment data: `data/attachments.json`
- Images are stored in the repository, not in external image hosts.

## Admin publishing
The Admin login uses a GitHub fine-grained personal access token. Restrict it to this repository and grant **Contents: Read and write**. Enter the token in the Admin login password field. The token is held in session storage for that browser tab and is not included in the repository files. Keep it private and sign out to clear it.

Edits to Weapons, Attachments, Value List and News are committed to the matching JSON file in `data/`. GitHub Pages refreshes the public data after the deployment/cache updates. Static GitHub Pages does not provide public visitor registration or private account management; manage repository collaborators in GitHub.
