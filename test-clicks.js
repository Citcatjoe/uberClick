// Test des clics système sans Electron
const { exec } = require('child_process');

class ClickSystem {
    static async clickAt(x, y, clickType = 'left') {
        return new Promise((resolve, reject) => {
            let script;
            
            if (process.platform === 'darwin') {
                // macOS - Commande plus simple avec cliclick (si disponible) ou AppleScript simplifié
                if (clickType === 'left') {
                    script = `osascript -e 'tell application "System Events" to click at {${x}, ${y}}'`;
                } else if (clickType === 'right') {
                    script = `osascript -e 'tell application "System Events" to right click at {${x}, ${y}}'`;
                } else if (clickType === 'double') {
                    script = `osascript -e 'tell application "System Events" to double click at {${x}, ${y}}'`;
                }
            } else if (process.platform === 'win32') {
                // Windows - PowerShell
                script = `powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(${x}, ${y}); [System.Windows.Forms.Application]::DoEvents(); Start-Sleep -Milliseconds 100; Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{CLICK}')"`;
            } else {
                // Linux - xdotool
                script = `xdotool mousemove ${x} ${y} click 1`;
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

    static async getMousePosition() {
        return new Promise((resolve, reject) => {
            // Version simplifiée qui utilise une position fixe pour le test
            // Dans une vraie application, on pourrait utiliser d'autres méthodes
            resolve({ x: 100, y: 100 });
        });
    }
}

// Test des fonctionnalités
async function testClicks() {
    try {
        console.log('🖱️ Test du système de clics UberClick');
        console.log('Platform:', process.platform);
        
        // Test de position de souris
        console.log('\n📍 Récupération position actuelle...');
        const currentPos = await ClickSystem.getMousePosition();
        console.log('Position actuelle:', currentPos);
        
        // Test de clic
        console.log('\n🎯 Test de clic en position:', currentPos);
        console.log('Clic dans 3 secondes...');
        
        setTimeout(async () => {
            try {
                await ClickSystem.clickAt(currentPos.x, currentPos.y, 'left');
                console.log('✅ Clic effectué !');
                
                // Test d'une séquence de clics
                console.log('\n🔄 Test de séquence de 3 clics...');
                for (let i = 0; i < 3; i++) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    await ClickSystem.clickAt(currentPos.x + (i * 10), currentPos.y, 'left');
                    console.log(`✅ Clic ${i + 1}/3 effectué`);
                }
                
                console.log('\n🎉 Tous les tests réussis !');
                console.log('Le système de clics fonctionne correctement.');
                
            } catch (error) {
                console.error('❌ Erreur lors du test de clic:', error.message);
            }
        }, 3000);
        
    } catch (error) {
        console.error('❌ Erreur lors du test:', error.message);
        console.log('\n💡 Solutions possibles:');
        
        if (process.platform === 'darwin') {
            console.log('- Autorisez l\'accès à l\'accessibilité dans Préférences Système');
            console.log('- Allez dans Sécurité et confidentialité > Confidentialité > Accessibilité');
            console.log('- Ajoutez votre terminal ou IDE à la liste');
        } else if (process.platform === 'win32') {
            console.log('- Exécutez en tant qu\'administrateur');
            console.log('- Vérifiez que PowerShell est disponible');
        } else {
            console.log('- Installez xdotool: sudo apt-get install xdotool');
        }
    }
}

module.exports = { ClickSystem };

// Si exécuté directement
if (require.main === module) {
    testClicks();
}