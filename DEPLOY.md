# Déploiement automatique vers Infomaniak

Chaque push sur `main` déclenche [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) :
build dans GitHub Actions, test de fumée, puis envoi par rsync sur l'hébergement.

Les commits « TinaCMS content update » que TinaCloud crée quand un rédacteur
enregistre passent par le même chemin — **une modification de contenu part donc
en ligne toute seule**, sans intervention.

## Pourquoi un redémarrage n'est presque jamais nécessaire

Le serveur Astro lit les pages prérendues depuis le disque **à chaque requête**.
Remplacer les fichiers de `dist/client` suffit donc à mettre le contenu en ligne
immédiatement, processus Node inchangé.

Le workflow ne demande un redémarrage que lorsque `dist/server` ou les
dépendances changent, c'est-à-dire quand le code du site évolue — pas quand son
contenu change.

## Ce qu'il faut configurer une fois

Dans **Settings → Secrets and variables → Actions** du dépôt GitHub.

### Secrets

| Secret | Contenu |
| --- | --- |
| `SSH_PRIVATE_KEY` | Clé privée de déploiement (voir plus bas). Coller la clé entière, en-têtes compris. |
| `SSH_KNOWN_HOSTS` | Sortie de `ssh-keyscan -p <port> <hôte>`. Épingle l'empreinte du serveur. |
| `SSH_USER` | Utilisateur SSH Infomaniak. |
| `SSH_HOST` | Hôte SSH, par ex. `xxxxx.ftp.infomaniak.com`. |
| `PUBLIC_TINA_CLIENT_ID` | Depuis [app.tina.io](https://app.tina.io). |
| `TINA_TOKEN` | Depuis [app.tina.io](https://app.tina.io). |

### Variables

| Variable | Contenu |
| --- | --- |
| `SITE_URL` | `https://astro-visuall.visuall-demo.ch` — alimente sitemap, RSS et balises OpenGraph. |
| `DEPLOY_PATH` | Dossier de l'application sur le serveur, celui qui contient `dist/`. |
| `SSH_PORT` | Optionnel, `22` par défaut. |
| `RESTART_COMMAND` | Optionnel — voir « Redémarrage » ci-dessous. |

### Clé de déploiement

Générer une paire dédiée, sans passphrase (Actions ne peut pas en saisir une) :

```bash
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/visuall_deploy -N ""
```

Ajouter la clé **publique** (`~/.ssh/visuall_deploy.pub`) aux clés autorisées de
l'hébergement dans le Manager Infomaniak, puis coller la clé **privée**
(`~/.ssh/visuall_deploy`) dans le secret `SSH_PRIVATE_KEY`.

Épingler ensuite l'empreinte du serveur :

```bash
ssh-keyscan -p 22 xxxxx.ftp.infomaniak.com
```

et coller le résultat dans `SSH_KNOWN_HOSTS`.

## Redémarrage

L'offre Node.js managée d'Infomaniak expose start/stop/restart depuis le
tableau de bord du Manager. Aucune API publique de redémarrage n'est documentée,
donc :

- **`RESTART_COMMAND` non défini** (par défaut) : le workflow déploie, puis
  affiche un avertissement invitant à cliquer sur **Redémarrer** dans le Manager.
  Le contenu, lui, est déjà en ligne.
- **`RESTART_COMMAND` défini** : le workflow exécute cette commande en SSH. À
  renseigner si votre configuration permet un redémarrage en ligne de commande
  (superviseur qui relance le process, `pm2 restart <app>`, etc.).

Rappel : ce cas ne se présente que lors d'un changement de code, pas de contenu.

## Sécurité

Le `TINA_TOKEN` est compilé dans `dist/server/chunks/`. C'est du code serveur,
jamais servi publiquement — mais la racine web de l'application doit pointer sur
`dist/client`, **pas** sur `dist/`. `SSH_KNOWN_HOSTS` est requis pour cette
raison : sans empreinte épinglée, rsync ferait confiance à n'importe quel hôte
qui répond, et le transfert contient ce token.

## Déclencher un déploiement à la main

Onglet **Actions** → *Deploy to Infomaniak* → **Run workflow**. Utile pour
remettre en ligne l'état courant sans nouveau commit.
