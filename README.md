# Selective Freedium Redirector

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?logo=google-chrome)](https://chrome.google.com/webstore)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Security: Audited](https://img.shields.io/badge/Security-Audited-brightgreen)](#security)

A privacy-first Chrome extension that automatically redirects Medium articles to Freedium, but only on specified Medium domains to minimize security risks and protect user privacy.

## Features

- **🔒 Privacy-First**: Only monitors specified Medium domains, no global tracking
- **⚡ Toggle Control**: Easy on/off switch in popup interface
- **🎨 Custom Domains**: Add/remove custom Medium publications
- **🛡️ Secure**: Minimal permissions, input validation, no data collection
- **🎨 Modern UI**: Clean, responsive popup interface

## Supported Domains

The extension automatically redirects articles from these domains:
- `medium.com` (and all subdomains)
- `towardsdatascience.com`
- `hackernoon.com`
- `levelup.gitconnected.com`
- `betterprogramming.pub`
- `javascript.plainenglish.io`
- `python.plainenglish.io`
- `aws.plainenglish.io`
- `blog.devgenius.io`
- `codeburst.io`
- `uxplanet.org`
- `proandroiddev.com`
- `itnext.io`

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `src/` folder
5. The extension will be installed and ready to use

## Usage

1. **Toggle Redirection**: Click the extension icon and use the toggle switch
2. **View Status**: The popup shows current status and statistics
3. **Add Custom Domains**: Enter a domain (e.g., `example.com` or `*.example.com`) and click "Add"
4. **Remove Custom Domains**: Click "Remove" next to any custom domain

## Development

### Project Structure
```
selective-freedium-redirector/
├── src/                    # Extension source files
│   ├── manifest.json       # Chrome extension manifest
│   ├── background.js       # Background service worker
│   ├── rules.json         # Redirect rules
│   ├── popup.html/css/js  # Popup interface
│   └── icons/             # Extension icons
├── scripts/               # Build and development scripts
└── README.md             # This file
```

### Building
```bash
# Build extension for distribution
./scripts/build.sh

# Prepare for pull request
./scripts/prepare-pr.sh
```

### Testing
1. Load extension in Chrome developer mode
2. Visit any supported Medium domain
3. Verify automatic redirection to Freedium
4. Test toggle functionality and custom domain management

## Security

This extension follows security best practices:
- **Minimal Permissions**: Only `storage` and `declarativeNetRequest`
- **Domain-Specific**: Only accesses predefined Medium domains
- **Input Validation**: Strict validation for custom domains
- **No Data Collection**: All preferences stored locally
- **XSS Prevention**: Safe DOM manipulation practices

## Privacy

- **No Tracking**: No analytics, telemetry, or user behavior monitoring
- **Local Storage**: All data stored locally in your browser
- **No External Calls**: Only redirects to Freedium when needed
- **Minimal Data**: Only stores toggle state and custom domains

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes in the `src/` directory
4. Test thoroughly in Chrome
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

---

**Note**: This extension is not affiliated with Medium or Freedium. It's an independent tool created to improve user experience when reading Medium articles.