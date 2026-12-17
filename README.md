# Campaign Relay

Turn one offer into an Instagram caption, short-video shot list and email. Review and hand off each channel with its own tagged destination link. Relay does not fetch the link, write new facts, sign you into social accounts or publish. It uses your brief and deterministic templates.

## Try it

Node 24 was used for the clean build. Run:

```sh
npm ci --ignore-scripts
node --test tests/*.test.mjs
npm run build
python3 -m http.server 4321 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4321/`. Enter your campaign name, audience, offer and next action; optionally add a visual/proof point and a public link. Build drafts. Edit one and review its checks. **Copy** or **Download this channel** includes the channel’s proper link, even while the other channels are unreviewed. Approve all three only if you need a single bundle. An edit resets that channel's approval; changing the brief locks export until it is rebuilt.

Reloading your normal browser tab restores the brief and the current drafts. Your browser stores them as plain text for this origin only. If storage is blocked or another tab changed the campaign, Relay keeps the on-screen draft, offers a local backup and does not replace saved work. Use only campaign copy and public URLs suitable for handoff. The built-in example is fictional and points to an intentionally non-resolving domain.

## Cloudflare static hosting

Build command: `npm ci --ignore-scripts && npm run build`. Output: **`dist/`**. Use Node 24 and upload the output as [Cloudflare Pages static assets](https://developers.cloudflare.com/pages/get-started/direct-upload/) or set `assets.directory` to `./dist` in a [Workers Static Assets project](https://developers.cloudflare.com/workers/static-assets/binding/). No server, API route, secret, function or database is needed. Ship the whole directory, including its `assets/` files. Its public entry point is `/`; keep the asset paths rooted at the domain. This repository does not configure or change a live Cloudflare project.

Before launch, open the deployed preview in a fresh browser. Enter your own sample campaign, refresh, recheck a channel, and verify that the downloaded link has that channel's UTM source.
