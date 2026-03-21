# Obsidian MD to TXT and Share

This is a plugin for Obsidian (https://obsidian.md) designed for seamless integration with mobile devices and external services like NotebookLM.

It allows you to convert your active Markdown notes into `.txt` files and share them via the native Share API (perfect for iOS/Android).

## Features

1.  **Save as `.txt` and Share**:
    *   Converts the active `.md` file to a `.txt` file within your Vault and opens the native Share sheet.
    *   You can specify a custom destination folder in the settings.
2.  **Share Directly (Without Saving)**:
    *   Creates a virtual `.txt` file in memory with the format `[filename]_[YYYYMMDDHHmm].txt` (based on the last modification time).
    *   Shares this virtual file directly without cluttering your Vault.
3.  **Share as Raw Text**:
    *   Shares the note content as raw text.
    *   Can automatically prepend a `# [filename]_[date]` header to ensure the source is identifiable (configurable in settings).
4.  **Flexible Fallbacks**:
    *   If the Share API is unavailable (e.g., on Desktop), it falls back to copying the file path or content to the clipboard.
    *   Includes logic to handle iOS-specific sharing quirks (avoiding duplicate title files).

## Usage with NotebookLM (iOS Tip)

On iOS, sharing Markdown files directly to the NotebookLM app can sometimes result in generic labels like "Text" or cryptic `file:///` paths as the source name.

This plugin provides a smoother workflow:
- **Virtual File Sharing**: By sharing a virtual `.txt` file with a timestamped name, NotebookLM (Web via Google Drive) can better recognize the source.
- **Header Insertion**: Enabling the filename header ensures that even if NotebookLM labels the source generically, the very first line of the content clearly identifies which note it came from.

## Settings

- **.txt save location**: Specify a folder path (e.g., `Exports/txt`) where `.txt` files should be saved. Leave empty to save alongside the original `.md` file.
- **Insert filename header**: Toggle whether to prepend `# [filename]_[YYYYMMDDHHmm]` to shared text.

## Installation

### Using BRAT (Recommended)
You can install this plugin using [Obsidian42 - BRAT](https://github.com/TfTHacker/obsidian42-brat):
1.  Open the BRAT "Add Beta plugin" list.
2.  Add the repository URL: `https://github.com/lalate/obsidian-md-to-txt-and-share`.

### Manual Installation
1.  Download the latest release (`main.js`, `manifest.json`).
2.  Create a folder named `obsidian-md-to-txt-and-share` inside your Vault's `.obsidian/plugins/` directory.
3.  Place the downloaded files into that folder and enable it in Obsidian settings.

## License
0-BSD
