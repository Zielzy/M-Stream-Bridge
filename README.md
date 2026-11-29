<p align="center">
  <img src="assets/images/banner.webp" width="100" alt="M-Stream Bridge Banner">
</p>

<h1 align="center">M-Stream-Bridge</h1>

<p align="center">
  <a href="https://github.com/Zielzy/M-Stream-Bridge/releases">
    <img src="https://img.shields.io/github/downloads/Zielzy/M-Stream-Bridge/total.svg">
  </a>
  <a href="https://ko-fi.com/Zielzy">
    <img src="https://img.shields.io/badge/Ko--fi-Support-ff5e5b?logo=kofi">
  </a>
</p>

<p align="center">
  A companion tool that expands Migaku Player support to many more non-DRM streaming websites via a local proxy. Includes Jimaku and Subdl API integration for multi-language subtitle fetching.
</p>

## Features

- **Media Interception**: Automatically detects and captures HLS (`.m3u8`) and Direct (MP4) video streams from your browser.
- **Migaku Video Player Integration**: Seamlessly pipes unsupported video streams into Migaku Player via a local proxy, enabling advanced language learning tools.
- **Multi-Provider Subtitle Injection**: Integrates with Jimaku (for Japanese) and Subdl (for 10+ global languages) to automatically fetch and inject subtitles directly into the player, and captures built-in site subtitles (`.vtt`, `.srt`, `.ass`, HLS) directly in the dashboard's **Subtitle Tracks** panel.
- **Local Dashboard**: A bundled local server dashboard (running on port 7000) to monitor stream status, manually search for subtitles, configure API keys, and manage server settings.

## How It Works

M-Stream Bridge coordinates three main layers to bridge browser media into Migaku:

1. **Interception**: When you play a video in your browser, the **Chrome Extension** intercepts the stream requests (HLS playlists or Direct video links) along with their network authorization headers (Cookies, User-Agents, Referers) and sends them to the local server.
2. **Local Proxying**: The local **Server** receives the stream. Since media servers usually protect streams against hotlinking and CORS, the server acts as a local proxy, forwarding the video chunks while preserving the original browser headers required by the media server.
3. **Injected Integration**: Inside Migaku Player, the **DevTools Snippet** renders a floating control bar. It feeds Migaku a dummy video to pass initial drag-and-drop checks, then instantly swaps the video source with the local proxied stream URL, while injecting subtitle tracks fetched from the **Jimaku or Subdl APIs**.

<div align="center">

<table>
<tr>
<td>
<img src="assets/images/preview-1.webp" width="500" alt="Dashboard Preview">
</td>
<td>
<img src="assets/images/preview-2.webp" width="500" alt="Subtitle Lookup Preview">
</td>
</tr>
</table>

</div>

## Privacy

- Runs 100% locally on your machine.
- No browsing data is collected.
- No media streams are uploaded to external servers.
- No analytics or tracking.
  
## Included Files

- `extension/` - Chrome extension folder to be loaded unpacked.
- `M-Stream Bridge.exe` - local bridge server and default launcher.
- `migaku-player-snippet.js` - Chrome DevTools Snippet for Migaku Player.

## Setup
### Step #1 - Extension

1. Extract the release zip.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the `extension` folder from this release.
6. Pin the `extension`.
7. Start the server:
   - **Windows:** Run `M-Stream Bridge.exe`.
   - **macOS / Linux (CLI):**
     1. Install `ffmpeg` (e.g., `brew install ffmpeg` on macOS or `sudo apt install ffmpeg` on Linux).
     2. Set up environment & run:
        ```bash
        python3 -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
        python dist/main.py
        ```
     *(macOS Note: If port 7000 is occupied, turn off AirPlay Receiver in System Settings → General → AirDrop & Handoff).*
8. When the dashboard opens, save your Jimaku or Subdl API keys and configure your preferred subtitle languages for automatic subtitle lookup.

### Step #2 - Snippets

This step is manual because Chrome extensions cannot safely install DevTools Snippets for you.

1. Open Migaku Player.
2. Press `F12` to open Chrome DevTools.
3. Navigate to the **Sources** tab.
4. In the left-hand navigation pane, look for **Snippets**.
5. **If you don't see it**, click the double angle brackets (>>) to expand the hidden menu, then select **Snippets**.
<table>
<tr>
<td>
<img src="assets/images/devtools-snippets.webp" width="288" height="178" alt="DevTools Snippets Menu">
</td>
</tr>
</table>

6. Create a new snippet named `migaku-player-snippet`.
7. Open `migaku-player-snippet.js` in a text editor.
8. Copy the whole file `Ctrl+A` into the new Chrome snippet.
9. Press `Ctrl+S` inside DevTools to save the snippet.

### Step #3 - Get API Keys

To enable automatic subtitle fetching, you need to provide API keys for the supported providers in the M-Stream Bridge dashboard:

**Jimaku API Key (Best for Japanese/Anime):**
1. Create an account at [Jimaku.cc](https://jimaku.cc/login).
2. Navigate to your [Account](https://jimaku.cc/account).
3. Generate a new key and copy it into the dashboard.

**Subdl API Key (Best for General Media & Global Languages):**
1. Create an account at [Subdl.com](https://subdl.com).
2. Navigate to the [API portal](https://subdl.com/panel/api).
3. Copy your API key into the dashboard and configure your preferred languages.

## Normal Use

1. Start the server (`M-Stream Bridge.exe` on Windows, or `./venv/bin/python dist/main.py` on macOS/Linux).
2. Open a supported non-DRM video page.
3. Let the video play for about 5–10 seconds.
4. Open the extension popup and click **Open Migaku Player**.
5. Run the `migaku-player-snippet` snippet in Migaku Player.
6. Click **Play** to start streaming into Migaku Player.
7. Click **Subtitle** to automatically fetch and inject subtitles (or pick any site-captured/manual subtitle from **Subtitle Tracks** in the dashboard).
8. If you switch to a different video source, click **Exit Video** in Migaku Player before playing again.

### How to Run the `migaku-player-snippet`

Run this whenever Migaku Player needs the bridge UI again:

1. Open Migaku Player.
2. Open DevTools (`F12`).
3. Open Command Menu / File Search (`Ctrl+P` or `Cmd+P` on macOS).
4. Type `!` (Run Snippet mode).
5. Select `migaku-player-snippet`.
6. Press `Enter`.

## Support Me

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/W4B71ZIEH5)

If you find this project useful, you can support me on Ko-fi ☕

## Tips
Use `Ctrl+Alt+B` (or `Ctrl+Option+B` on macOS) to toggle (show/hide) the `migaku-player-snippet` UI.
