#!/usr/bin/env node

// Démonstration de vrais clics système avec UberClick
const { UberClickApp } = require('./standalone-app');

async function demo() {
    console.log('🎯 Démonstration UberClick - Vrais Clics Système\n');
    
    const app = new UberClickApp();
    
    console.log('🔧 Configuration de la démonstration:');
    app.setConfig({
        x: 400,          // Position X
        y: 300,          // Position Y
        interval: 1500,  // 1.5 secondes entre chaque clic
        clickType: 'left', // Clic gauche
        repeatCount: 5   // 5 clics au total
    });
    
    console.log('\n📝 Instructions:');
    console.log('1. Ouvrez une application (ex: TextEdit, Notes, ou navigateur)');
    console.log('2. Placez le curseur dans une zone de texte');
    console.log('3. L\'auto-clicker va cliquer 5 fois à la position (400, 300)');
    console.log('4. Vous devriez voir les clics se produire réellement!');
    
    console.log('\n⚠️ IMPORTANT:');
    console.log('- Sur macOS: Autorisez l\'accès à l\'accessibilité');
    console.log('- Position (400, 300) = environ centre de l\'écran');
    console.log('- Chaque clic sera espacé de 1.5 secondes');
    
    console.log('\n⏰ La démonstration commencera dans 5 secondes...');
    console.log('Préparez votre application cible!');
    
    setTimeout(() => {
        console.log('\n🚀 Début de la démonstration!');
        app.startClicking();
    }, 5000);
    
    // Arrêt automatique après la démonstration
    setTimeout(() => {
        console.log('\n✅ Démonstration terminée!');
        console.log('\n💡 Résultats attendus:');
        console.log('- 5 clics réels ont été effectués');
        console.log('- À la position (400, 300) sur votre écran');
        console.log('- Si une application était ouverte, elle a reçu les clics');
        
        console.log('\n🎉 UberClick fonctionne avec de vrais clics système!');
        process.exit(0);
    }, 15000);
}

// Gestionnaire d'arrêt d'urgence
process.on('SIGINT', () => {
    console.log('\n🛑 Démonstration interrompue');
    process.exit(0);
});

demo();