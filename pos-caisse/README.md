# Système POS Caisse - Point de Vente Français

Un système de caisse enregistreuse moderne développé avec React et TypeScript, spécialement conçu pour les commerces français.

## 🚀 Fonctionnalités

### 📱 Page d'Accueil
- Affichage des produits (5 par ligne)
- Panier d'achat interactif
- Génération automatique de reçus
- Impression des reçus
- Gestion temps réel du stock

### 📦 Page Produits
- Création et édition de produits
- Upload d'images (fichier ou URL)
- Gestion des prix et stocks
- Recherche et filtrage
- Interface CRUD complète

### 📋 Page Historique
- Consultation de tous les reçus générés
- Rapports de chiffre d'affaires (jour/semaine/mois/année)
- Statistiques de vente détaillées
- Réimpression des reçus

### 📊 Page Stock
- Visualisation du stock actuel
- Alertes de stock faible
- Modification rapide des quantités
- Valeur totale du stock
- Statuts colorés (en stock/faible/rupture)

### ⚙️ Page Paramètres
- Configuration du modèle de reçu (police, logo, marges)
- Gestion des alertes de stock
- Autorisation/interdiction des stocks négatifs
- Configuration de la devise
- Taux de TVA personnalisable

### 📈 Page Rapports
- Graphiques des ventes (quotidien/hebdomadaire/mensuel/trimestriel/annuel)
- Analyse des produits les plus vendus
- Visualisation de la valeur du stock
- Métriques de performance
- Graphiques interactifs avec Chart.js

## 🛠️ Technologies Utilisées

- **React 18** avec TypeScript
- **React Router** pour la navigation
- **Tailwind CSS** pour le styling
- **Chart.js** avec React-ChartJS-2 pour les graphiques
- **Lucide React** pour les icônes
- **LocalStorage** pour la persistance des données

## 🎯 Installation et Utilisation

1. **Installation des dépendances :**
   ```bash
   npm install
   ```

2. **Démarrage du serveur de développement :**
   ```bash
   npm start
   ```

3. **Accès à l'application :**
   Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur

## 📋 Structure du Projet

```
src/
├── components/          # Composants réutilisables
│   └── Layout.tsx      # Layout principal avec navigation
├── pages/              # Pages de l'application
│   ├── HomePage.tsx    # Page d'accueil/caisse
│   ├── ProductsPage.tsx # Gestion des produits
│   ├── HistoryPage.tsx # Historique des ventes
│   ├── StockPage.tsx   # Gestion du stock
│   ├── SettingsPage.tsx # Paramètres
│   └── ReportsPage.tsx # Rapports et analyses
├── types/              # Types TypeScript
│   └── index.ts        # Définitions des interfaces
├── utils/              # Utilitaires
│   └── storage.ts      # Gestion du localStorage
└── App.tsx             # Composant principal
```

## 🎨 Fonctionnalités Détaillées

### Gestion des Ventes
- Ajout rapide de produits au panier
- Calcul automatique des taxes (TVA)
- Gestion des quantités
- Contrôle du stock en temps réel
- Génération de reçus formatés

### Gestion des Stocks
- Alertes automatiques de stock faible
- Possibilité d'autoriser les stocks négatifs
- Seuils d'alerte configurables
- Valeur du stock en temps réel

### Rapports et Analyses
- Chiffre d'affaires par période
- Produits les plus vendus
- Évolution des ventes
- Répartition du stock par statut

### Personnalisation
- Devise configurable (€, $, £, ¥, CHF)
- Modèle de reçu personnalisable
- Logo et marges ajustables
- Taux de TVA modifiable

## 📊 Données d'Exemple

Le système est livré avec des produits d'exemple :
- Café Expresso
- Croissant
- Sandwich Jambon
- Jus d'Orange
- Salade César

## 🔧 Configuration

Toutes les configurations sont accessibles via la page **Paramètres** :
- Devise du système
- Taux de TVA
- Seuils d'alerte de stock
- Modèle de reçu
- Gestion des stocks négatifs

## 📱 Responsive Design

L'application est entièrement responsive et s'adapte à :
- Ordinateurs de bureau
- Tablettes
- Smartphones

## 💾 Persistance des Données

Les données sont sauvegardées localement dans le navigateur via localStorage :
- Produits
- Reçus/Historique des ventes
- Paramètres utilisateur

## 🖨️ Impression

Fonctionnalité d'impression optimisée pour :
- Reçus de caisse
- Formatage automatique pour l'impression
- Styles spécifiques pour l'impression

## 🚀 Production

Pour construire l'application pour la production :

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `build/`.

## 📝 Licence

Ce projet est sous licence MIT.

---

**Développé avec ❤️ pour les commerces français**