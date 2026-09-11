# Patchies Janitor Bridge

Captures the currently rendered Janitor profile as a local, script-free HTML snapshot for Profile Studio.

## Opera GX, Opera, Chrome, and Edge

1. Open the browser's extensions manager.
2. Enable Developer mode.
3. Choose **Load unpacked**.
4. Select this \`browser-extension\` folder.
5. Open a Janitor profile and use **Capture this profile**.
6. In Profile Studio, choose **Import snapshot** and select the downloaded HTML file.

## Firefox desktop and Android

Use \`about:debugging\` → **This Firefox** → **Load Temporary Add-on** and select \`manifest.json\`. Permanent distribution requires Mozilla signing.

## Safari on macOS, iPhone, and iPad

The source is WebExtension-compatible. Convert/package it as a Safari Web Extension through Xcode or Apple's web extension packager, then enable access to \`janitorai.com\`.

## Privacy

Snapshots remain local. Scripts, frames, form values, password inputs, refresh/CSP metadata, inline event handlers, and nonces are removed before download. Review a snapshot as text before sharing it.
