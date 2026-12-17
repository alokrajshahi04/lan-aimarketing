# Campaign Relay

One brief, three editable campaign drafts and one reviewed handoff. For Instagram, short video and email. No account, model call, tracking or posting.

```sh
npm ci
npm run dev
node --experimental-strip-types --test tests/relay.test.mjs
```

Use Node 22 or newer. Open the local app and choose **Load fictional brief** → **Build drafts**. Edit a channel, check the claims, destination and CTA, then repeat for the other drafts. Download one review packet. A changed draft clears only that channel’s checks. A changed brief blocks export until you rebuild it. Link tagging is local and does not verify the destination. Export before closing the tab.

The bakery example is fictional and its URL deliberately does not resolve. The app uses deterministic templates, not generated research. See [launch brief](docs/launch.md).
