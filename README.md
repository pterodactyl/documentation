<p align="center">
  <a href="https://docs.pterodactyl.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
      <img alt="Pterodactyl" src=".github/assets/logo-light.svg" height="72">
    </picture>
  </a>
</p>

![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/pterodactyl/documentation/docker-release.yml?label=Deploy&style=for-the-badge&branch=master)
![Discord](https://img.shields.io/discord/122900397965705216?label=Discord&logo=Discord&logoColor=white&style=for-the-badge)
![GitHub contributors](https://img.shields.io/github/contributors/pterodactyl/documentation?style=for-the-badge)

# Pterodactyl Documentation

This repository is the source of [docs.pterodactyl.io](https://docs.pterodactyl.io): how to install, run, and extend
the Pterodactyl Panel and Wings, for both 2.0 and 1.x.

Pterodactyl® is a free, open-source game server management panel built with PHP, React, and Go. Designed with security
in mind, Pterodactyl runs all game servers in isolated Docker containers while exposing a beautiful and intuitive
UI to end users.

## Documentation

* [Install the Panel](https://docs.pterodactyl.io/v2/panel/getting-started)
* [Install Wings](https://docs.pterodactyl.io/v2/wings/installing)
* [Upgrade from 1.x](https://docs.pterodactyl.io/v2/upgrading/upgrading-from-v1)
* [Extensions](https://docs.pterodactyl.io/v2/extensions)
* [API Reference](https://docs.pterodactyl.io/v2/api)
* [1.x Documentation](https://docs.pterodactyl.io/v1)
* Or, get additional help [via Discord](https://discord.gg/pterodactyl)

To give the docs to an AI assistant, add `.md` to any page's address to get it as Markdown.
[`/llms.txt`](https://docs.pterodactyl.io/llms.txt) lists every page.

## Editing a Page

Every page has an **Edit on GitHub** link at the bottom. Pages are MDX files:

| Folder             | Contents         |
|--------------------|------------------|
| `content/docs/v2`  | Pterodactyl 2.0  |
| `content/docs/v1`  | Pterodactyl 1.x  |

Each folder's `meta.json` sets the order of its pages in the sidebar. Every page starts with a title and a one-line
description:

```mdx
---
title: Upgrading Wings
description: Upgrade Wings to a newer version.
---
```

Write short, plain sentences, and run every command you add before you open a pull request. Pages can also use:

* `<Callout type="warn">` for something the reader must not miss.
* Headings that end in `[step]`. A run of them at the same level becomes a numbered list of steps.
* Code blocks that fill in the reader's setup. Write `<domain>`, `php8.3`, and `/var/www/pterodactyl` in commands,
  and a `<SetupPanel />` on the page lets the reader replace them with their own values.
* `<ShowFor webserver="nginx">` to show a section only to readers with that setup.

## Running Locally

You need Node.js 24.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. Before you open a pull request, check that the site still builds:

```bash
npm run types:check
npm run build
```

### API Reference

The 2.0 API reference is built from `openapi-v2.json`, which comes from the Panel. To update it, run
`composer docs:openapi` in a Panel checkout, then point `api:sync` at that checkout:

```bash
npm run api:sync -- ../panel
```

## Deployment

Every push to `master` builds a Docker image, publishes it as `ghcr.io/pterodactyl/documentation` with the tags
`latest` and `sha-<commit>`, and deploys it to docs.pterodactyl.io.

## Sponsors

I would like to extend my sincere thanks to the following sponsors for helping fund Pterodactyl's development.
[Interested in becoming a sponsor?](https://github.com/sponsors/pterodactyl)

| Company                                                                           | About                                                                                                                                                                                                                                           |
|-----------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [**Buildurly**](https://buildurly.com/)                                           | Buildurly is a hardware procurement company. They deliver tailored, enterprise-grade hardware solutions designed around your unique needs. From sourcing to delivery, Buildurly's white-glove service ensures a seamless, worry-free, professional experience.                                                                                                                                          |
| [**Hosturly**](https://hosturly.com/)                                             | Hosturly is an enterprise hosting provider. They provide cost-effective, high-performance, and reliable services, including VPS, Web, Dedicated, and Colocation.                                                                                |
| [**indifferent broccoli**](https://indifferentbroccoli.com/)                      | indifferent broccoli is a game server hosting and rental company. With them, you get top-notch computer power for your gaming sessions. They destroy lag, latency, and complexity--letting you focus on the fun stuff.                         |
| [**Infraly, LLC**](https://infraly.co/)                                           | Infraly is an infrastructure company powering the next generation of online services. Through their brands, Infraly delivers cutting-edge solutions across multiple markets. Their vertically integrated approach provides unmatched performance, scalability, and reliability, giving our customers full control.                                                                                     |
| [**MineStrator**](https://minestrator.com/)                                       | MineStrator is a game server hosting provider. Looking for the most high-end French hosting company for your Minecraft server? More than 24,000 members on our Discord trust us. Give us a try!                                                |
| [**Physgun**](https://physgun.com/)                                               | Physgun is a game server hosting provider. Most providers rent rack space and rebrand a panel. At Physgun, they engineer the performance, write the features, and staff the support. Physgun truly is game hosting perfected!                   |
| [**WISP**](https://wisp.gg/)                                                      | WISP is an industry-leading SaaS platform for game server management, designed for hosting companies, gaming organizations, and enthusiasts. WISP combines modern, intuitive interfaces with powerful tools, making server deployment and administration seamless, scalable, and efficient.                                                                                                                 |
