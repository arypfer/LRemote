# LRemote

USB Game Controller for Adobe Lightroom Classic

Map your Xbox, PlayStation, or any USB game controller to Lightroom keyboard shortcuts for a faster photo editing workflow.

## Features

- **Auto-detect inputs** - Press any button to add it to your mapping list
- **40+ Lightroom actions** - Navigation, ratings, flags, develop tools, and more
- **Profiles** - Save and load different mapping configurations
- **System tray** - Runs in background, minimizes to tray
- **Global hotkey** - Ctrl+Shift+L to show/hide
- **Cross-platform** - Windows 10/11 and macOS (Intel + Apple Silicon)

## Installation

Download the latest release from the [Releases](../../releases) page.

See [RELEASE_NOTES.md](RELEASE_NOTES.md) for security bypass instructions (required for unsigned apps).

## Development

### Prerequisites

- Node.js 20+
- Python 3.11+
- npm

### Setup

```bash
# Install Node dependencies
npm install

# Install Python dependencies
pip install pygame pynput pyinstaller

# Run in development mode
npm start
```

### Building

```bash
# Build Python backend first
# Windows:
npm run build-python-win

# macOS:
npm run build-python-mac

# Build Electron app
npm run dist
```

## How It Works

1. **Python backend** (pygame) reads controller input
2. **Electron frontend** provides the UI for mapping buttons to actions
3. **pynput** simulates keyboard shortcuts that Lightroom responds to

## License

ISC
