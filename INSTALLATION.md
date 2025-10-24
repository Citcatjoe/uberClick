# Installation et Configuration d'UberClick

## 🚨 Problèmes d'installation rencontrés

L'installation d'Electron a échoué à cause de problèmes de certificats SSL. Voici plusieurs solutions :

## 📋 Solutions pour installer Electron

### Solution 1: Configuration npm SSL
```bash
npm config set strict-ssl false
npm config set registry http://registry.npmjs.org/
npm install
```

### Solution 2: Variables d'environnement
```bash
export NODE_TLS_REJECT_UNAUTHORIZED=0
npm install
```

### Solution 3: Installation manuelle d'Electron
```bash
npm install -g electron@22.3.27
npm install electron-builder@24.6.4 --save-dev
```

### Solution 4: Utiliser Yarn
```bash
npm install -g yarn
yarn install
```

## 🌐 Version Démo Web

En attendant la résolution des problèmes d'installation, vous pouvez tester l'interface avec la version web :

1. Ouvrez le fichier `demo.html` dans votre navigateur
2. Testez toutes les fonctionnalités de l'interface
3. La démo simule visuellement les clics dans une zone de test

## 🚀 Une fois Electron installé

### Démarrage en développement
```bash
npm start
```

### Build pour production
```bash
# macOS
npm run build:mac

# Windows (depuis macOS avec outils appropriés)
npm run build:win

# Les deux
npm run build:all
```

## 🔧 Fonctionnalités réelles vs démo

### Version démo web (demo.html)
- ✅ Interface complète et fonctionnelle
- ✅ Configuration des paramètres
- ✅ Simulation visuelle des clics
- ❌ Pas de vrais clics système

### Version Electron (main.js + renderer.js)
- ✅ Interface complète
- ✅ Simulation de clics (code préparé pour RobotJS)
- ⚠️ Nécessite l'ajout d'une bibliothèque native pour les vrais clics

## 📦 Pour activer les vrais clics système

Une fois Electron installé, ajoutez une bibliothèque native :

```bash
# Option 1: RobotJS (peut nécessiter des outils de build)
npm install robotjs

# Option 2: Applescript sur macOS
npm install node-osascript

# Option 3: Solution cross-platform
npm install @nut-tree/nut-js
```

## 🛡️ Permissions requises

### macOS
- Accessibilité : Préférences Système > Sécurité > Accessibilité
- Autoriser l'application ou le terminal

### Windows
- Exécution en tant qu'administrateur (optionnel)

## 🎯 Test de l'application

1. **Démo web** : Ouvrez `demo.html` pour tester l'interface
2. **Version Electron** : Une fois installée, lancez `npm start`
3. **Vérification** : Testez tous les contrôles et la sauvegarde des presets

## 📞 Support

Si les problèmes persistent :
- Vérifiez votre connexion internet
- Essayez depuis un autre réseau
- Utilisez un VPN si nécessaire
- Contactez l'administrateur réseau pour les certificats SSL