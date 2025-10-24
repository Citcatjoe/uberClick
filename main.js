const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let mainWindow;
let isClicking = false;
let clickInterval;

function createWindow() {
  // Créer la fenêtre principale
  mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
    minWidth: 350,
    minHeight: 500,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, 'assets/icon.png'),
    titleBarStyle: 'default',
    resizable: true,
    show: false
  });

  // Charger l'interface
  mainWindow.loadFile('index.html');

  // Afficher la fenêtre quand elle est prête
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Gérer la fermeture de la fenêtre
  mainWindow.on('closed', () => {
    mainWindow = null;
    stopClicking();
  });
}

// Fonction pour effectuer un vrai clic système
async function systemClick(x, y, clickType = 'left') {
  return new Promise((resolve, reject) => {
    let script;
    
    if (process.platform === 'darwin') {
      // macOS - AppleScript
      if (clickType === 'left') {
        script = `osascript -e 'tell application "System Events" to click at {${x}, ${y}}'`;
      } else if (clickType === 'right') {
        script = `osascript -e 'tell application "System Events" to right click at {${x}, ${y}}'`;
      } else if (clickType === 'double') {
        script = `osascript -e 'tell application "System Events" to double click at {${x}, ${y}}'`;
      }
    } else if (process.platform === 'win32') {
      // Windows - PowerShell avec API Windows
      const buttonCode = clickType === 'right' ? '0x0008' : '0x0002';
      const buttonUpCode = clickType === 'right' ? '0x0010' : '0x0004';
      
      script = `powershell -Command "
        Add-Type @'
        using System;
        using System.Runtime.InteropServices;
        public class MouseAPI {
          [DllImport(\\"user32.dll\\")]
          public static extern bool SetCursorPos(int x, int y);
          [DllImport(\\"user32.dll\\")]
          public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, UIntPtr dwExtraInfo);
        }
'@
        [MouseAPI]::SetCursorPos(${x}, ${y})
        Start-Sleep -Milliseconds 50
        [MouseAPI]::mouse_event(${buttonCode}, 0, 0, 0, 0)
        [MouseAPI]::mouse_event(${buttonUpCode}, 0, 0, 0, 0)
      "`;
    } else {
      // Linux - xdotool
      const button = clickType === 'right' ? '3' : '1';
      script = `xdotool mousemove ${x} ${y} click ${button}`;
    }

    exec(script, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve(stdout);
      }
    });
  });
}

// Fonction pour démarrer l'auto-click
async function startClicking(config) {
  if (isClicking) return;
  
  isClicking = true;
  const { x, y, interval, clickType, repeatCount } = config;
  
  let clickCount = 0;
  
  clickInterval = setInterval(async () => {
    try {
      // Effectuer un vrai clic système
      await systemClick(x, y, clickType);
      
      clickCount++;
      
      // Envoyer le nombre de clics à l'interface
      if (mainWindow) {
        mainWindow.webContents.send('click-performed', clickCount);
      }
      
      // Arrêter si limite de répétitions atteinte
      if (repeatCount > 0 && clickCount >= repeatCount) {
        stopClicking();
      }
    } catch (error) {
      console.error('Erreur lors du clic:', error);
      // Envoyer l'erreur à l'interface
      if (mainWindow) {
        mainWindow.webContents.send('click-error', error.message);
      }
      stopClicking();
    }
  }, interval);
}

// Fonction pour arrêter l'auto-click
function stopClicking() {
  if (clickInterval) {
    clearInterval(clickInterval);
    clickInterval = null;
  }
  isClicking = false;
  
  if (mainWindow) {
    mainWindow.webContents.send('clicking-stopped');
  }
}

// Événements IPC (communication avec l'interface)
ipcMain.on('start-clicking', (event, config) => {
  startClicking(config);
});

ipcMain.on('stop-clicking', () => {
  stopClicking();
});

ipcMain.on('get-mouse-position', async (event) => {
  try {
    // Pour la démo, on utilise une position fixe
    // Dans une vraie implémentation, on pourrait récupérer la vraie position
    const position = { x: 200, y: 200 };
    event.reply('mouse-position', position);
  } catch (error) {
    console.error('Erreur lors de la récupération de la position:', error);
    event.reply('mouse-position', { x: 200, y: 200 });
  }
});

ipcMain.on('is-clicking', (event) => {
  event.reply('clicking-status', isClicking);
});

// Gestion de l'application
app.whenReady().then(() => {
  createWindow();
  
  // Raccourcis globaux
  try {
    // F6 pour démarrer/arrêter
    globalShortcut.register('F6', () => {
      if (mainWindow) {
        mainWindow.webContents.send('toggle-clicking');
      }
    });
    
    // Escape pour arrêter d'urgence
    globalShortcut.register('Escape', () => {
      stopClicking();
    });
  } catch (error) {
    console.log('Impossible d\'enregistrer les raccourcis globaux:', error);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Nettoyer les raccourcis
  globalShortcut.unregisterAll();
  stopClicking();
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Nettoyer avant de quitter
  globalShortcut.unregisterAll();
  stopClicking();
});