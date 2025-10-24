#!/bin/bash

# Script d'installation UberClick
echo "🖱️ Installation d'UberClick..."

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérification de Node.js
print_status "Vérification de Node.js..."
if ! command -v node &> /dev/null; then
    print_error "Node.js n'est pas installé. Veuillez l'installer depuis https://nodejs.org/"
    exit 1
fi

node_version=$(node --version)
print_success "Node.js trouvé: $node_version"

# Vérification de npm
if ! command -v npm &> /dev/null; then
    print_error "npm n'est pas installé avec Node.js"
    exit 1
fi

npm_version=$(npm --version)
print_success "npm trouvé: $npm_version"

# Configuration npm pour éviter les problèmes de certificats
print_status "Configuration de npm..."
npm config set strict-ssl false
npm config set registry https://registry.npmjs.org/

# Nettoyage des installations précédentes
print_status "Nettoyage des installations précédentes..."
rm -rf node_modules package-lock.json

# Méthode 1: Installation directe
print_status "Tentative d'installation des dépendances..."
if npm install; then
    print_success "Installation réussie avec npm install"
else
    print_warning "Échec avec npm install, tentative avec des options spéciales..."
    
    # Méthode 2: Installation avec options spéciales
    if npm install --no-optional --no-shrinkwrap --no-package-lock; then
        print_success "Installation réussie avec options spéciales"
    else
        print_warning "Échec avec npm, tentative avec yarn..."
        
        # Méthode 3: Installation avec yarn
        if command -v yarn &> /dev/null; then
            if yarn install; then
                print_success "Installation réussie avec yarn"
            else
                print_error "Toutes les méthodes d'installation ont échoué"
                print_status "Essayez manuellement:"
                echo "  1. npm install electron@22.3.27"
                echo "  2. npm install applescript"
                exit 1
            fi
        else
            print_warning "Yarn n'est pas installé"
            print_status "Installation de yarn..."
            npm install -g yarn
            if yarn install; then
                print_success "Installation réussie avec yarn"
            else
                print_error "Installation impossible"
                exit 1
            fi
        fi
    fi
fi

# Test de l'application standalone
print_status "Test de l'application standalone..."
if node standalone-app.js --help > /dev/null 2>&1; then
    print_success "Application standalone fonctionnelle"
else
    print_warning "Problème avec l'application standalone"
fi

# Vérification des permissions macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    print_status "Détection de macOS - Vérification des permissions..."
    print_warning "⚠️ Permissions requises sur macOS:"
    echo "  1. Ouvrez Préférences Système"
    echo "  2. Allez dans Sécurité et confidentialité"
    echo "  3. Cliquez sur l'onglet Confidentialité"
    echo "  4. Sélectionnez 'Accessibilité' dans la liste de gauche"
    echo "  5. Cliquez sur le cadenas pour déverrouiller"
    echo "  6. Ajoutez votre terminal (Terminal.app ou iTerm2)"
    echo "  7. Ajoutez Node.js si présent dans la liste"
    echo ""
    print_status "Vous pouvez aussi ajouter les applications plus tard si nécessaire."
fi

# Instructions finales
print_success "🎉 Installation terminée!"
echo ""
print_status "🚀 Pour utiliser UberClick:"
echo ""
echo "📱 Version standalone (en ligne de commande):"
echo "  node standalone-app.js --help"
echo "  node standalone-app.js --x 200 --y 300 --interval 1000 --count 5"
echo ""
echo "🖥️ Version Electron (interface graphique):"
echo "  npm start  # (si Electron est installé)"
echo ""
echo "🌐 Version démo web:"
echo "  python3 -m http.server 8000"
echo "  Puis ouvrez: http://localhost:8000/demo.html"
echo ""
print_warning "⚠️ N'oubliez pas d'autoriser les permissions d'accessibilité sur macOS!"

print_success "✅ UberClick est prêt à utiliser!"