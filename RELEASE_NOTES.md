# LRemote v1.0.1

USB Game Controller for Adobe Lightroom Classic

## Downloads

| Platform | File | Notes |
|----------|------|-------|
| Windows (Installer) | `LRemote-Setup-1.0.1.exe` | Recommended for most users |
| Windows (Portable) | `LRemote-1.0.1.exe` | No installation required |
| macOS (Intel + Apple Silicon) | `LRemote-1.0.1.dmg` | Universal binary |
| macOS (ZIP) | `LRemote-1.0.1-mac.zip` | Alternative download |

---

## ⚠️ Important: Security Warnings

This app is not code-signed. You will see security warnings when first running it. This is normal for indie software. Follow the instructions below to bypass them.

---

### Windows: "Windows protected your PC"

When you see **"Microsoft Defender SmartScreen prevented an unrecognized app from starting"**:

1. Click **"More info"** (small text link below the warning)
2. Click **"Run anyway"**
3. The app will start normally

This warning only appears once. After the first run, Windows will remember your choice.

---

### macOS: "App is damaged and can't be opened" or "App can't be opened because it is from an unidentified developer"

**Method 1: Right-click to Open (Try this first)**

1. Locate `LRemote.app` in your Applications folder (or wherever you placed it)
2. **Right-click** (or Control-click) on the app
3. Select **"Open"** from the context menu
4. Click **"Open"** in the dialog that appears
5. The app will start normally

**Method 2: System Settings (If Method 1 doesn't work)**

1. Try to open the app normally (it will be blocked)
2. Open **System Settings** → **Privacy & Security**
3. Scroll down to the Security section
4. You'll see a message about LRemote being blocked
5. Click **"Open Anyway"**
6. Enter your password if prompted
7. Click **"Open"** in the final dialog

**Method 3: Terminal Command (If you see "App is damaged")**

1. Open **Terminal** (Applications → Utilities → Terminal)
2. Run this command:
   ```
   xattr -cr /Applications/LRemote.app
   ```
   (Adjust the path if you installed it elsewhere)
3. Now open the app normally

---

## System Requirements

- **Windows**: Windows 10 or Windows 11 (64-bit)
- **macOS**: macOS 10.15 (Catalina) or later (Intel and Apple Silicon supported)
- **Controller**: Any USB/Bluetooth game controller (Xbox, PlayStation, generic)
- **Software**: Adobe Lightroom Classic

---

## Quick Start

1. Connect your game controller
2. Launch LRemote
3. Press buttons on your controller to detect them
4. Assign Lightroom actions to each button
5. Open Lightroom Classic and start editing!

LRemote runs in the system tray. Close the window to minimize (the app keeps running). Use `Ctrl+Shift+L` (Windows) or `Cmd+Shift+L` (Mac) to show/hide the window.

---

## Troubleshooting

**Controller not detected?**
- Make sure the controller is connected before launching LRemote
- Try unplugging and reconnecting the controller
- On Mac, you may need to grant Input Monitoring permission in System Settings → Privacy & Security → Input Monitoring

**Actions not working in Lightroom?**
- Make sure Lightroom is the active (focused) window
- LRemote simulates keyboard shortcuts, so Lightroom must be in focus

---

## Feedback & Support

Report issues or request features on GitHub Issues.
