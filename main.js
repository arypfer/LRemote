const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, globalShortcut } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

// Auto-launch support
let AutoLaunch;
try {
  AutoLaunch = require('auto-launch');
} catch (e) {
  console.log('auto-launch not available');
}

let mainWindow;
let pythonProcess;
let pythonBuffer = '';
let tray = null;
let isQuitting = false;
let isControllerConnected = false;
let settings = {
  startMinimized: false,
  startWithWindows: false,
  globalHotkey: 'CommandOrControl+Shift+L'
};

// Load settings from file
function loadSettings() {
  try {
    const settingsPath = path.join(app.getPath('userData'), 'settings.json');
    const fs = require('fs');
    if (fs.existsSync(settingsPath)) {
      settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsPath, 'utf8')) };
    }
  } catch (e) {
    console.log('Could not load settings:', e);
  }
}

function saveSettings() {
  try {
    const settingsPath = path.join(app.getPath('userData'), 'settings.json');
    const fs = require('fs');
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  } catch (e) {
    console.log('Could not save settings:', e);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 450,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // For simple IPC, secure it later if needed
    },
    frame: true,
    title: "LRemote",
    autoHideMenuBar: true,
    resizable: false
  });

  mainWindow.loadFile('index.html');

  // DevTools disabled - uncomment for debugging
  // mainWindow.webContents.openDevTools();

  // Minimize to tray instead of closing
  mainWindow.on('close', function (event) {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      return false;
    }
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function createTray() {
  // Create a simple tray icon (16x16 or 32x32)
  const iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
  
  // Create a fallback icon if file doesn't exist
  let trayIcon;
  try {
    trayIcon = nativeImage.createFromPath(iconPath);
    if (trayIcon.isEmpty()) {
      // Create a simple colored icon as fallback
      trayIcon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAADASURBVDiNpdMxDoJAEAXQtwewsLGy8Qb2XsLKxsZeL+ENvIGNhYWFN7CxsLCx4AZewMJCQxYWWBYS/MlkMpn5mZ0dKKUQQsAYg5QSWmvEGJFSQs4Z3ntorZFzRggBKSW894gxIqWE1hpaa+Sc4b1HjBEpJXjvkXNGCAEpJaSU4JxDSgkxRnjvkVJCCAHOOaSUEEKAcw4pJYQQ4JxDSgkhBDjnkFJCCAHOOaSUEEKAcw4pJYQQ4JxDSgn/8wPUQF4Tc9LsJgAAAABJRU5ErkJggg==');
    }
  } catch (e) {
    // Create a simple colored icon as fallback
    trayIcon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAADASURBVDiNpdMxDoJAEAXQtwewsLGy8Qb2XsLKxsZeL+ENvIGNhYWFN7CxsLCx4AZewMJCQxYWWBYS/MlkMpn5mZ0dKKUQQsAYg5QSWmvEGJFSQs4Z3ntorZFzRggBKSW894gxIqWE1hpaa+Sc4b1HjBEpJXjvkXNGCAEpJaSU4JxDSgkxRnjvkVJCCAHOOaSUEEKAcw4pJYQQ4JxDSgkhBDjnkFJCCAHOOaSUEEKAcw4pJYQQ4JxDSgn/8wPUQF4Tc9LsJgAAAABJRU5ErkJggg==');
  }

  tray = new Tray(trayIcon);
  tray.setToolTip('LRemote - Controller for Lightroom');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show LRemote',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'Status: Running',
      enabled: false
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  // Double-click to show window
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function startPythonBackend() {
  let scriptPath;
  let command;
  let args = [];

  if (app.isPackaged) {
    // Production: Executable is in resources/bin
    const resourcesPath = process.resourcesPath;
    const binName = process.platform === 'win32' ? 'lremote-backend.exe' : 'lremote-backend';
    command = path.join(resourcesPath, 'bin', binName);
    // No arguments needed for the executable itself unless we want to pass flags
    console.log("Starting production backend from:", command);
  } else {
    // Development: Use python command on the source file
    command = 'python'; // or 'python3'
    scriptPath = path.join(__dirname, 'backend', 'main.py');
    args = [scriptPath];
    console.log("Starting development backend from:", scriptPath);
  }

  pythonProcess = spawn(command, args, {
      cwd: app.isPackaged ? path.dirname(command) : path.join(__dirname, 'backend'),
      windowsHide: true
  });

  pythonProcess.stdout.on('data', (data) => {
    console.log(`Python stdout: ${data}`);
    // Buffer data and process complete lines
    pythonBuffer += data.toString();
    
    // Split on newlines and process complete messages
    const lines = pythonBuffer.split('\n');
    
    // Keep the last incomplete line in the buffer
    pythonBuffer = lines.pop() || '';
    
    // Process each complete line
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        
        if (mainWindow) {
            try {
                const message = JSON.parse(trimmed);
                mainWindow.webContents.send('python-data', message);
            } catch (e) {
                console.log("Raw output from python:", trimmed);
            }
        }
    }
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`Python stderr: ${data}`);
  });

  pythonProcess.on('close', (code) => {
    console.log(`Python process exited with code ${code}`);
  });
}

app.on('ready', () => {
  loadSettings();
  createWindow();
  createTray();
  startPythonBackend();
  registerGlobalHotkey();
  
  // Start minimized if setting enabled
  if (settings.startMinimized) {
    mainWindow.hide();
  }
});

function registerGlobalHotkey() {
  // Unregister existing hotkeys first
  globalShortcut.unregisterAll();
  
  try {
    globalShortcut.register(settings.globalHotkey, () => {
      if (mainWindow) {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    });
  } catch (e) {
    console.log('Could not register global hotkey:', e);
  }
}

function updateTrayIcon() {
  if (!tray) return;
  
  // Green for connected, red for disconnected
  const color = isControllerConnected ? '#4caf50' : '#f44336';
  const iconData = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6" fill="${color}"/>
  </svg>`;
  
  const icon = nativeImage.createFromDataURL(
    'data:image/svg+xml;base64,' + Buffer.from(iconData).toString('base64')
  );
  
  tray.setImage(icon);
  tray.setToolTip(`LRemote - ${isControllerConnected ? 'Controller Connected' : 'No Controller'}`);
}

function setupAutoLaunch() {
  if (!AutoLaunch) return;
  
  const autoLauncher = new AutoLaunch({
    name: 'LRemote',
    path: app.getPath('exe')
  });
  
  if (settings.startWithWindows) {
    autoLauncher.enable();
  } else {
    autoLauncher.disable();
  }
}

app.on('window-all-closed', function () {
  // Don't quit when window is closed - keep running in tray
});

app.on('activate', function () {
  if (mainWindow === null) createWindow();
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (pythonProcess) {
    pythonProcess.kill();
  }
  if (tray) {
    tray.destroy();
  }
});

// IPC handlers
ipcMain.on('update-mapping', (event, mapping) => {
    console.log('Sending mapping update to Python:', mapping);
    if(pythonProcess) {
        const message = JSON.stringify({type: 'mapping_update', data: mapping}) + '\n';
        pythonProcess.stdin.write(message);
    }
});

// Settings IPC
ipcMain.on('get-settings', (event) => {
    event.reply('settings-data', settings);
});

ipcMain.on('update-settings', (event, newSettings) => {
    settings = { ...settings, ...newSettings };
    saveSettings();
    
    // Apply settings
    if (newSettings.globalHotkey) {
        registerGlobalHotkey();
    }
    if (newSettings.startWithWindows !== undefined) {
        setupAutoLaunch();
    }
});

ipcMain.on('connection-status', (event, connected) => {
    isControllerConnected = connected;
    updateTrayIcon();
});

ipcMain.on('export-mappings', (event, data) => {
    const { dialog } = require('electron');
    const fs = require('fs');
    
    dialog.showSaveDialog(mainWindow, {
        title: 'Export Mappings',
        defaultPath: 'lremote-mappings.json',
        filters: [{ name: 'JSON', extensions: ['json'] }]
    }).then(result => {
        if (!result.canceled && result.filePath) {
            fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2));
            event.reply('export-complete', true);
        }
    });
});

ipcMain.on('import-mappings', (event) => {
    const { dialog } = require('electron');
    const fs = require('fs');
    
    dialog.showOpenDialog(mainWindow, {
        title: 'Import Mappings',
        filters: [{ name: 'JSON', extensions: ['json'] }],
        properties: ['openFile']
    }).then(result => {
        if (!result.canceled && result.filePaths.length > 0) {
            try {
                const data = JSON.parse(fs.readFileSync(result.filePaths[0], 'utf8'));
                event.reply('import-complete', data);
            } catch (e) {
                event.reply('import-error', 'Invalid file format');
            }
        }
    });
});
