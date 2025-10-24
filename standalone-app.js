#!/usr/bin/env node

// UberClick - Version standalone (sans Electron)
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

class UberClickApp {
    constructor() {
        this.isClicking = false;
        this.clickInterval = null;
        this.config = {
            x: 100,
            y: 100,
            interval: 1000,
            clickType: 'left',
            repeatCount: 0
        };
        this.clickCount = 0;
    }

    async clickAt(x, y, clickType = 'left') {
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
                // Windows - PowerShell avec méthode API Windows
                const buttonCode = clickType === 'right' ? '0x0008' : '0x0002'; // Right: MOUSEEVENTF_RIGHTDOWN, Left: MOUSEEVENTF_LEFTDOWN
                const buttonUpCode = clickType === 'right' ? '0x0010' : '0x0004'; // Right: MOUSEEVENTF_RIGHTUP, Left: MOUSEEVENTF_LEFTUP
                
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

    startClicking() {
        if (this.isClicking) return;
        
        console.log(`🚀 Démarrage de l'auto-clicker...`);
        console.log(`📍 Position: ${this.config.x}, ${this.config.y}`);
        console.log(`⏱️ Intervalle: ${this.config.interval}ms`);
        console.log(`🖱️ Type: ${this.config.clickType}`);
        console.log(`🔄 Répétitions: ${this.config.repeatCount || 'infini'}`);
        console.log(`\n⚠️ L'auto-clicker va démarrer dans 3 secondes...`);
        console.log(`Appuyez sur Ctrl+C pour arrêter d'urgence\n`);
        
        setTimeout(() => {
            this.isClicking = true;
            this.clickCount = 0;
            
            this.clickInterval = setInterval(async () => {
                try {
                    await this.clickAt(this.config.x, this.config.y, this.config.clickType);
                    this.clickCount++;
                    
                    process.stdout.write(`\r✅ Clics effectués: ${this.clickCount}`);
                    
                    if (this.config.repeatCount > 0 && this.clickCount >= this.config.repeatCount) {
                        this.stopClicking();
                    }
                } catch (error) {
                    console.error(`\n❌ Erreur lors du clic: ${error.message}`);
                    this.stopClicking();
                }
            }, this.config.interval);
        }, 3000);
    }

    stopClicking() {
        if (!this.isClicking) return;
        
        this.isClicking = false;
        if (this.clickInterval) {
            clearInterval(this.clickInterval);
            this.clickInterval = null;
        }
        
        console.log(`\n\n🛑 Auto-clicker arrêté`);
        console.log(`📊 Total de clics effectués: ${this.clickCount}`);
    }

    setConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        console.log('⚙️ Configuration mise à jour:', this.config);
    }

    showHelp() {
        console.log(`
🖱️ UberClick - Auto Clicker en ligne de commande

Usage: node standalone-app.js [options]

Options:
  --x <number>        Position X (défaut: 100)
  --y <number>        Position Y (défaut: 100)
  --interval <ms>     Intervalle entre clics en ms (défaut: 1000)
  --type <type>       Type de clic: left, right, double (défaut: left)
  --count <number>    Nombre de répétitions, 0 = infini (défaut: 0)
  --help             Afficher cette aide

Exemples:
  node standalone-app.js --x 200 --y 300 --interval 500 --count 10
  node standalone-app.js --x 150 --y 200 --type right --interval 2000

Raccourcis:
  Ctrl+C             Arrêt d'urgence

⚠️ Permissions requises sur macOS:
  Autorisez l'accès à l'accessibilité dans:
  Préférences Système > Sécurité et confidentialité > Confidentialité > Accessibilité
        `);
    }

    parseArgs() {
        const args = process.argv.slice(2);
        const config = {};
        
        for (let i = 0; i < args.length; i++) {
            switch (args[i]) {
                case '--x':
                    config.x = parseInt(args[++i]);
                    break;
                case '--y':
                    config.y = parseInt(args[++i]);
                    break;
                case '--interval':
                    config.interval = parseInt(args[++i]);
                    break;
                case '--type':
                    config.clickType = args[++i];
                    break;
                case '--count':
                    config.repeatCount = parseInt(args[++i]);
                    break;
                case '--help':
                    this.showHelp();
                    return false;
            }
        }
        
        if (Object.keys(config).length > 0) {
            this.setConfig(config);
        }
        
        return true;
    }

    async run() {
        console.log('🖱️ UberClick - Auto Clicker\n');
        
        if (!this.parseArgs()) {
            return;
        }
        
        // Gestionnaire d'arrêt d'urgence
        process.on('SIGINT', () => {
            console.log('\n\n🛑 Arrêt d\'urgence détecté (Ctrl+C)');
            this.stopClicking();
            process.exit(0);
        });
        
        // Vérification des permissions
        console.log('🔍 Vérification des permissions...');
        try {
            await this.clickAt(this.config.x, this.config.y, 'left');
            console.log('✅ Permissions OK - Prêt à démarrer\n');
        } catch (error) {
            console.log('❌ Erreur de permissions:', error.message);
            console.log('\n💡 Sur macOS, autorisez l\'accès à l\'accessibilité:');
            console.log('   Préférences Système > Sécurité > Confidentialité > Accessibilité');
            console.log('   Ajoutez votre terminal ou Node.js à la liste\n');
        }
        
        this.startClicking();
    }
}

// Exécution si appelé directement
if (require.main === module) {
    const app = new UberClickApp();
    app.run();
}

module.exports = { UberClickApp };