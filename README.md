# UberClick - Auto Clicker

Une application d'auto-clicker **avec de vrais clics système** construite avec Electron et des APIs natives.

## 🚀 Fonctionnalités

- **Interface intuitive** : Design moderne et facile à utiliser
- **Vrais clics système** : Utilise AppleScript (macOS), PowerShell (Windows), xdotool (Linux)
- **Configuration flexible** : Position, intervalle, type de clic, répétitions
- **Raccourcis clavier** : F6 pour démarrer/arrêter, Escape pour arrêt d'urgence
- **Presets** : Sauvegarde et chargement de configurations
- **Cross-platform** : Compatible macOS, Windows et Linux
- **Types de clics** : Clic gauche, droit, double-clic
- **3 versions disponibles** : Electron GUI, Standalone CLI, Démo Web

## � Installation rapide

```bash
# Cloner et installer
git clone https://github.com/Citcatjoe/uberClick.git
cd uberClick
./install.sh
```

## 🎮 Utilisation

### 🖥️ Version Electron (Interface graphique)
```bash
npm start
```

### 📱 Version Standalone (Ligne de commande)
```bash
# Aide
node standalone-app.js --help

# Exemples
node standalone-app.js --x 200 --y 300 --interval 1000 --count 5
node standalone-app.js --x 150 --y 200 --type right --interval 2000
```

### 🌐 Version Démo Web (Test interface)
```bash
python3 -m http.server 8000
# Ouvrir: http://localhost:8000/demo.html
```

### Build pour production

**macOS (.dmg) :**
```bash
npm run build:mac
```

**Windows (.exe) :**
```bash
npm run build:win
```

**Les deux platforms :**
```bash
npm run build:all
```

Les fichiers de distribution seront générés dans le dossier `dist/`.

## ⌨️ Raccourcis clavier

- **F6** : Démarrer/Arrêter l'auto-clicker
- **Escape** : Arrêt d'urgence

## 🎯 Configuration

### Position du clic
- Saisissez manuellement les coordonnées X et Y
- Ou utilisez le bouton "Capturer position" pour sélectionner automatiquement

### Timing
- **Intervalle** : Temps entre chaque clic (minimum 50ms)
- **Répétitions** : Nombre de clics à effectuer (0 = infini)

### Type de clic
- Clic gauche
- Clic droit  
- Double-clic

### Presets
- Sauvegardez vos configurations fréquentes
- Chargez rapidement des presets existants
- Gérez vos presets (supprimer, renommer)

## 🛡️ Sécurité

Cette application utilise RobotJS pour simuler les clics de souris. Selon votre système d'exploitation, vous pourriez avoir besoin d'accorder des autorisations d'accessibilité :

### macOS
1. Allez dans Préférences Système > Sécurité et confidentialité > Confidentialité
2. Sélectionnez "Accessibilité" dans la liste de gauche
3. Ajoutez l'application UberClick ou votre terminal/IDE

### Windows
Aucune configuration spéciale requise.

## 🏗️ Architecture

- **main.js** : Processus principal Electron
- **renderer.js** : Logique de l'interface utilisateur
- **index.html** : Structure de l'interface
- **styles.css** : Design et animations
- **package.json** : Configuration et dépendances

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche pour votre fonctionnalité
3. Commiter vos changements
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## ⚠️ Avertissement

Utilisez cette application de manière responsable. L'automation de clics peut violer les conditions d'utilisation de certaines applications ou services. L'auteur n'est pas responsable de l'utilisation inappropriée de ce logiciel.

## 📞 Support

Si vous rencontrez des problèmes ou avez des suggestions, n'hésitez pas à ouvrir une issue sur GitHub.

---

Made with ❤️ by [Citcatjoe](https://github.com/Citcatjoe)