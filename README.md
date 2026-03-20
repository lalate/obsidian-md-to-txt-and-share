# Obsidian MD to TXT and Share

This is a plugin for Obsidian (https://obsidian.md).

It allows you to seamlessly convert your active Markdown note into a `.txt` file and share it with other applications using the native Share API (perfect for mobile devices).

## Features

1. **Convert to TXT**: With a single click or command, the currently active `.md` file is read and a `.txt` version is created in the exact same folder within your Vault.
2. **Native Share Sheet**: On mobile devices (iOS/Android), it uses the Web Share API (`navigator.share`) to open the native sharing menu. You can quickly send the text file to email, messaging apps, or other text editors.
3. **Desktop Fallback**: If the Share API is not available or does not support file sharing (e.g., on Desktop Obsidian), the plugin safely falls back to copying the absolute file path of the saved `.txt` file to your clipboard.
4. **Text Share Fallback**: If the operating system refuses to share the `File` object itself, the plugin attempts to share the plain text content instead.

## Usage

1. Open any Markdown (`.md`) file in your Vault.
2. You can trigger the export by either:
   - Clicking the "Save active note as txt and share" icon in the left ribbon.
   - Opening the Command Palette (`Cmd/Ctrl + P`) and selecting **"Save active note as txt and share"**.
3. A `.txt` file with the same name will be generated in the same directory.
4. If on mobile, the Share Sheet will appear. If on desktop, the file path will be copied to your clipboard.

## Installation

### Manual Installation
1. Download the latest release (`main.js`, `manifest.json`, `styles.css` if any).
2. Create a folder named `obsidian-md-to-txt-and-share` inside your Vault's `.obsidian/plugins/` directory.
3. Place the downloaded files into that folder.
4. Reload Obsidian and enable the plugin in Settings > Community Plugins.

### Using BRAT
You can install this plugin early using [Obsidian42 - BRAT](https://github.com/TfTHacker/obsidian42-brat).
Simply add the repository URL `https://github.com/lalate/obsidian-md-to-txt-and-share` to the BRAT "Add Beta plugin" list.

## Development

Clone the repository and run the following commands:

```bash
npm i
npm run dev
```

## License
0-BSD
