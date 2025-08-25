#!/bin/bash

echo "🚀 Démarrage du système de caisse français..."

# Check if node_modules exist
if [ ! -d "server/node_modules" ] || [ ! -d "client/node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm run install-all
fi

echo "🔧 Démarrage du serveur backend..."
cd server && npm start &
SERVER_PID=$!

echo "⏳ Attente du démarrage du serveur..."
sleep 5

echo "🌐 Démarrage du client React..."
cd ../client && npm start &
CLIENT_PID=$!

echo "✅ Applications démarrées!"
echo "📱 Frontend: http://localhost:3000"
echo "🔗 Backend API: http://localhost:5000"
echo ""
echo "Pour arrêter les applications, appuyez sur Ctrl+C"

# Wait for both processes
wait $SERVER_PID $CLIENT_PID