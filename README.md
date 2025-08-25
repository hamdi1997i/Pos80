# Système de Caisse Français (French POS System)

Un système de point de vente complet développé en React/TypeScript avec Node.js et SQLite.

## Fonctionnalités

### 🏠 Page d'Accueil
- Affichage des produits (5 par ligne)
- Panier d'achat interactif
- Génération et impression de reçus
- Gestion du stock en temps réel

### 📦 Gestion des Produits
- Création, modification et suppression de produits
- Upload d'images
- Gestion du stock
- Prix et inventaire

### 📊 Historique des Ventes
- Liste complète des ventes
- Détails des transactions
- Rapports de chiffre d'affaires (jour/semaine/mois/année)
- Réimpression des reçus

### 📋 Gestion du Stock
- Vue d'ensemble du stock actuel
- Alertes de stock faible
- Valeur totale du stock
- Filtres et recherche

### ⚙️ Paramètres
- Configuration du template de reçu (taille police, logo, marges)
- Gestion des devises
- Paramètres d'alerte de stock
- Autorisation de stock négatif

### 📈 Rapports et Analyses
- Graphiques de ventes (barres, courbes, camembert)
- Analyses par période (jour/semaine/mois/trimestre/année)
- Valeur du stock
- Statistiques de vente

## Installation

### Prérequis
- Node.js (version 14 ou supérieure)
- npm ou yarn

### Installation rapide

1. **Installer toutes les dépendances :**
```bash
npm run install-all
```

2. **Démarrer l'application :**
```bash
npm run dev
```

L'application sera disponible sur :
- Frontend : http://localhost:3000
- Backend API : http://localhost:5000

### Installation manuelle

1. **Cloner le projet :**
```bash
git clone <repository-url>
cd french-pos-caisse
```

2. **Installer les dépendances du serveur :**
```bash
cd server
npm install
```

3. **Installer les dépendances du client :**
```bash
cd ../client
npm install
```

4. **Démarrer le serveur :**
```bash
cd ../server
npm run dev
```

5. **Démarrer le client (dans un nouveau terminal) :**
```bash
cd client
npm start
```

## Structure du Projet

```
french-pos-caisse/
├── server/                 # Backend Node.js/Express
│   ├── index.js           # Point d'entrée du serveur
│   ├── uploads/           # Dossier des images uploadées
│   └── pos_caisse.db      # Base de données SQLite
├── client/                # Frontend React/TypeScript
│   ├── src/
│   │   ├── components/    # Composants React
│   │   ├── pages/         # Pages de l'application
│   │   ├── hooks/         # Hooks personnalisés
│   │   └── types/         # Types TypeScript
│   └── public/
└── package.json           # Configuration principale
```

## API Endpoints

### Produits
- `GET /api/products` - Liste des produits
- `POST /api/products` - Créer un produit
- `PUT /api/products/:id` - Modifier un produit
- `DELETE /api/products/:id` - Supprimer un produit

### Ventes
- `GET /api/sales` - Liste des ventes
- `POST /api/sales` - Enregistrer une vente

### Rapports
- `GET /api/reports/sales-summary?period=day|week|month|year` - Résumé des ventes
- `GET /api/reports/stock-value` - Valeur du stock
- `GET /api/reports/sales-chart?period=day|week|month|quarter|year` - Données graphiques

### Paramètres
- `GET /api/settings` - Récupérer les paramètres
- `PUT /api/settings` - Modifier les paramètres

## Technologies Utilisées

### Frontend
- React 18 avec TypeScript
- Material-UI (MUI) pour l'interface utilisateur
- React Router pour la navigation
- Recharts pour les graphiques
- Axios pour les requêtes HTTP

### Backend
- Node.js avec Express
- SQLite pour la base de données
- Multer pour l'upload de fichiers
- CORS pour les requêtes cross-origin

## Configuration

### Base de données
La base de données SQLite est créée automatiquement au premier démarrage avec les tables suivantes :
- `products` - Produits
- `sales` - Ventes
- `settings` - Paramètres du système

### Upload d'images
Les images sont stockées dans le dossier `server/uploads/` et servies statiquement.

### Paramètres par défaut
- Devise : EUR
- Taille de police : 12px
- Marge : 10px
- Seuil d'alerte stock : 5
- Alertes activées par défaut

## Fonctionnalités Avancées

### Impression de Reçus
- Template personnalisable
- Logo configurable
- Impression directe depuis le navigateur

### Gestion du Stock
- Alertes automatiques
- Stock négatif optionnel
- Suivi en temps réel

### Rapports
- Graphiques interactifs
- Exports de données
- Analyses multi-périodes

## Développement

### Scripts disponibles
- `npm run dev` - Démarrer en mode développement
- `npm run build` - Build de production
- `npm run server` - Serveur uniquement
- `npm run client` - Client uniquement

### Variables d'environnement
- `PORT` - Port du serveur (défaut: 5000)

## Support

Pour toute question ou problème, veuillez créer une issue dans le repository.

## Licence

MIT License