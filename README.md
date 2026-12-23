<div align="center">
  <img src="assets/icon.svg" width="88" alt="LinkLift logo">
  <h1>LinkLift</h1>
  <p><strong>Copy any page as a link, in one click.</strong><br>
  Markdown, rich text, HTML or plain text, with tracking parameters removed.</p>
  <p>
    <a href="https://png261.github.io/linklift/">Website</a> ·
    <a href="https://chromewebstore.google.com/detail/ojfjcjklfcglgnkajkapjjmfaolgnbjb">Chrome Web Store</a> ·
    <a href="#install-from-source">Install from source</a>
  </p>
  <img src="docs/assets/og.png" width="820" alt="LinkLift popup with a copied Markdown link">
</div>

## What it does

Click the toolbar button, or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>, and a link to the current page is on your clipboard in the format you used last.

| Format | Result |
| --- | --- |
| Markdown | `[Page title](https://example.com)` |
| Rich text link | A clickable link for Google Docs, Gmail, Notion and Slack |
| HTML | `<a href="https://example.com">Page title</a>` |
| Title and URL | The title, then the address on a new line |
| URL only | `https://example.com` |

- **Clean links.** Removes `utm_*`, `fbclid`, `gclid` and other tracking parameters. One switch turns it off.
- **Keyboard first.** Press <kbd>1</kbd> to <kbd>5</kbd> in the popup to switch format.
- **Light and dark.** Follows your system theme.

## Privacy

LinkLift collects no data. It has no server, no account and no analytics.

| Permission | Why |
| --- | --- |
| `activeTab` | Read the title and address of the current tab, only when you open LinkLift |
| `storage` | Save your settings |

## Install

The Chrome Web Store listing is in review. Once it is approved, install it from the [store page](https://chromewebstore.google.com/detail/ojfjcjklfcglgnkajkapjjmfaolgnbjb).

### Install from source

```sh
git clone https://github.com/png261/linklift.git
cd linklift
pnpm install
pnpm build
```

Open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and select `.output/chrome-mv3`.

## Develop

Built with [WXT](https://wxt.dev) and plain TypeScript.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the extension in a browser with live reload |
| `pnpm build` | Build for production |
| `pnpm zip` | Build and package the store zip |
| `pnpm compile` | Type-check |
| `bun test` | Run the unit tests |
| `pnpm icons` | Regenerate the PNG icons from `assets/icon.svg` |

The link formats and the tracking-parameter cleaner live in [`utils/formats.ts`](utils/formats.ts). The popup is in [`entrypoints/popup`](entrypoints/popup).

## Licence

[MIT](LICENSE)
