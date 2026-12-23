# Picture-in-Picture Chrome Extension

> **Fork notes.** Compared with [upstream](https://github.com/GoogleChromeLabs/picture-in-picture-chrome-extension),
> this fork changes `src/script.js` (and bumps the version in `src/manifest.json`): videos inside open shadow roots
> are found, and a player's `disablePictureInPicture` hint is cleared, then restored, when you explicitly trigger the
> extension. If that player carried the hint, the automatic follow to the next player (for example the next episode)
> also accepts players with the hint for the rest of the session; otherwise flagged players are skipped. This makes
> the shortcut work on sites such as Disney+. Closed shadow roots cannot be searched. Everything
> else is upstream and the changes are licensed under Apache-2.0 like the rest. Install it unpacked from
> `chrome://extensions` (Developer mode, Load unpacked, the `src` folder). The Chrome Web Store listing below is
> upstream's and does not contain these changes.

A simple Chrome Extension to demonstrate the [Picture-in-Picture Web API](https://wicg.github.io/picture-in-picture/) in Chrome.

Get it on the Chrome Web Store at https://chrome.google.com/webstore/detail/hkgfoiooedgoejojocmhlaklaeopbecg

<img src="https://raw.githubusercontent.com/beaufortfrancois/picture-in-picture-chrome-extension/master/screenshot.png">

## Configuration

The keyboard shortcut (defaults to `Alt-P`) can be changed on the
Chrome Extension Shortcuts settings page:
chrome://extensions/shortcuts
