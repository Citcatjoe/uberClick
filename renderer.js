const { ipcRenderer } = require('electron');

class UberClick {
    constructor() {
        this.isClicking = false;
        this.clickCount = 0;
        this.presets = this.loadPresets();
        this.initializeElements();
        this.setupEventListeners();
        this.loadPresetOptions();
    }

    initializeElements() {
        // Éléments de contrôle
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.getPositionBtn = document.getElementById('getPositionBtn');
        
        // Éléments de configuration
        this.posXInput = document.getElementById('posX');
        this.posYInput = document.getElementById('posY');
        this.intervalInput = document.getElementById('interval');
        this.repeatCountInput = document.getElementById('repeatCount');
        this.clickTypeInputs = document.querySelectorAll('input[name="clickType"]');
        
        // Éléments de statut
        this.statusElement = document.getElementById('status');
        this.clickCountElement = document.getElementById('clickCount');
        
        // Éléments de presets
        this.presetSelect = document.getElementById('presetSelect');
        this.presetNameInput = document.getElementById('presetName');
        this.savePresetBtn = document.getElementById('savePresetBtn');
        this.loadPresetBtn = document.getElementById('loadPresetBtn');
        this.deletePresetBtn = document.getElementById('deletePresetBtn');
    }

    setupEventListeners() {
        // Boutons principaux
        this.startBtn.addEventListener('click', () => this.startClicking());
        this.stopBtn.addEventListener('click', () => this.stopClicking());
        this.getPositionBtn.addEventListener('click', () => this.capturePosition());

        // Presets
        this.savePresetBtn.addEventListener('click', () => this.savePreset());
        this.loadPresetBtn.addEventListener('click', () => this.loadPreset());
        this.deletePresetBtn.addEventListener('click', () => this.deletePreset());
        this.presetSelect.addEventListener('change', () => this.onPresetSelectChange());

        // Validation des inputs
        this.intervalInput.addEventListener('change', () => this.validateInterval());
        
        // Événements IPC
        ipcRenderer.on('click-performed', (event, count) => {
            this.updateClickCount(count);
        });

        ipcRenderer.on('clicking-stopped', () => {
            this.updateUI(false);
        });

        ipcRenderer.on('mouse-position', (event, position) => {
            this.updatePosition(position);
        });

        ipcRenderer.on('click-error', (event, errorMessage) => {
            this.showNotification(`Erreur: ${errorMessage}`, 'error');
            this.stopClicking();
        });

        ipcRenderer.on('toggle-clicking', () => {
            if (this.isClicking) {
                this.stopClicking();
            } else {
                this.startClicking();
            }
        });

        // Raccourcis clavier locaux
        document.addEventListener('keydown', (event) => {
            if (event.key === 'F6') {
                event.preventDefault();
                if (this.isClicking) {
                    this.stopClicking();
                } else {
                    this.startClicking();
                }
            }
        });
    }

    validateInterval() {
        const interval = parseInt(this.intervalInput.value);
        if (interval < 50) {
            this.intervalInput.value = 50;
            this.showNotification('Intervalle minimum: 50ms', 'warning');
        }
    }

    getClickConfig() {
        const selectedClickType = document.querySelector('input[name="clickType"]:checked');
        
        return {
            x: parseInt(this.posXInput.value) || 100,
            y: parseInt(this.posYInput.value) || 100,
            interval: parseInt(this.intervalInput.value) || 1000,
            clickType: selectedClickType ? selectedClickType.value : 'left',
            repeatCount: parseInt(this.repeatCountInput.value) || 0
        };
    }

    startClicking() {
        if (this.isClicking) return;

        const config = this.getClickConfig();
        
        // Validation
        if (config.interval < 50) {
            this.showNotification('L\'intervalle doit être d\'au moins 50ms', 'error');
            return;
        }

        this.isClicking = true;
        this.clickCount = 0;
        this.updateUI(true);
        
        ipcRenderer.send('start-clicking', config);
        this.showNotification('Auto-clicker démarré!', 'success');
    }

    stopClicking() {
        if (!this.isClicking) return;

        this.isClicking = false;
        this.updateUI(false);
        
        ipcRenderer.send('stop-clicking');
        this.showNotification('Auto-clicker arrêté', 'info');
    }

    capturePosition() {
        this.showNotification('Positionnez votre souris et attendez 3 secondes...', 'info');
        
        setTimeout(() => {
            ipcRenderer.send('get-mouse-position');
        }, 3000);
    }

    updatePosition(position) {
        this.posXInput.value = position.x;
        this.posYInput.value = position.y;
        this.showNotification(`Position capturée: ${position.x}, ${position.y}`, 'success');
    }

    updateClickCount(count) {
        this.clickCount = count;
        this.clickCountElement.textContent = count;
        this.clickCountElement.classList.add('active');
        
        setTimeout(() => {
            this.clickCountElement.classList.remove('active');
        }, 300);
    }

    updateUI(isClicking) {
        this.isClicking = isClicking;
        this.startBtn.disabled = isClicking;
        this.stopBtn.disabled = !isClicking;
        
        if (isClicking) {
            this.statusElement.textContent = 'En cours...';
            this.statusElement.style.color = '#28a745';
            this.statusElement.classList.add('active');
        } else {
            this.statusElement.textContent = 'Arrêté';
            this.statusElement.style.color = '#6c757d';
            this.statusElement.classList.remove('active');
        }
    }

    // Gestion des presets
    loadPresets() {
        try {
            const stored = localStorage.getItem('uberclick-presets');
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Erreur lors du chargement des presets:', error);
            return {};
        }
    }

    savePresets() {
        try {
            localStorage.setItem('uberclick-presets', JSON.stringify(this.presets));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde des presets:', error);
        }
    }

    loadPresetOptions() {
        this.presetSelect.innerHTML = '<option value="">Sélectionner un preset...</option>';
        
        Object.keys(this.presets).forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            this.presetSelect.appendChild(option);
        });
    }

    savePreset() {
        const name = this.presetNameInput.value.trim();
        if (!name) {
            this.showNotification('Veuillez entrer un nom pour le preset', 'warning');
            return;
        }

        const config = this.getClickConfig();
        this.presets[name] = config;
        this.savePresets();
        this.loadPresetOptions();
        this.presetNameInput.value = '';
        
        this.showNotification(`Preset "${name}" sauvegardé!`, 'success');
    }

    loadPreset() {
        const selectedName = this.presetSelect.value;
        if (!selectedName || !this.presets[selectedName]) {
            this.showNotification('Veuillez sélectionner un preset valide', 'warning');
            return;
        }

        const preset = this.presets[selectedName];
        this.posXInput.value = preset.x;
        this.posYInput.value = preset.y;
        this.intervalInput.value = preset.interval;
        this.repeatCountInput.value = preset.repeatCount;
        
        // Sélectionner le type de clic
        const clickTypeInput = document.querySelector(`input[name="clickType"][value="${preset.clickType}"]`);
        if (clickTypeInput) {
            clickTypeInput.checked = true;
        }

        this.showNotification(`Preset "${selectedName}" chargé!`, 'success');
    }

    deletePreset() {
        const selectedName = this.presetSelect.value;
        if (!selectedName || !this.presets[selectedName]) {
            this.showNotification('Veuillez sélectionner un preset à supprimer', 'warning');
            return;
        }

        if (confirm(`Êtes-vous sûr de vouloir supprimer le preset "${selectedName}" ?`)) {
            delete this.presets[selectedName];
            this.savePresets();
            this.loadPresetOptions();
            this.showNotification(`Preset "${selectedName}" supprimé`, 'info');
        }
    }

    onPresetSelectChange() {
        const hasSelection = this.presetSelect.value !== '';
        this.loadPresetBtn.disabled = !hasSelection;
        this.deletePresetBtn.disabled = !hasSelection;
    }

    showNotification(message, type = 'info') {
        // Créer ou réutiliser l'élément de notification
        let notification = document.getElementById('notification');
        if (!notification) {
            notification = document.createElement('div');
            notification.id = 'notification';
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                z-index: 1000;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                max-width: 300px;
                word-wrap: break-word;
            `;
            document.body.appendChild(notification);
        }

        // Définir les couleurs selon le type
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };

        notification.style.backgroundColor = colors[type] || colors.info;
        notification.textContent = message;
        
        // Afficher la notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Masquer après 3 secondes
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
        }, 3000);
    }
}

// Initialiser l'application quand le DOM est prêt
document.addEventListener('DOMContentLoaded', () => {
    new UberClick();
});