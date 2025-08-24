import React, { useState, useEffect } from 'react';
import { Product, Settings, StockItem } from '../types';
import { storage } from '../utils/storage';
import { AlertTriangle, Package, TrendingDown, Edit, Save, X } from 'lucide-react';

export const StockPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>(storage.getSettings());
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [newStockValue, setNewStockValue] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    calculateStockItems();
  }, [products, settings]);

  const loadProducts = () => {
    const allProducts = storage.getProducts();
    setProducts(allProducts);
  };

  const calculateStockItems = () => {
    const items: StockItem[] = products.map(product => ({
      productId: product.id,
      productName: product.name,
      currentStock: product.stock,
      lowStockThreshold: settings.lowStockThreshold,
      isLowStock: product.stock <= settings.lowStockThreshold && product.stock > 0
    }));
    setStockItems(items);
  };

  const getFilteredItems = () => {
    let filtered = stockItems;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply stock level filter
    switch (filter) {
      case 'low':
        return filtered.filter(item => item.isLowStock);
      case 'out':
        return filtered.filter(item => item.currentStock === 0);
      default:
        return filtered;
    }
  };

  const getTotalStockValue = () => {
    return products.reduce((total, product) => {
      return total + (product.price * product.stock);
    }, 0);
  };

  const getLowStockCount = () => {
    return stockItems.filter(item => item.isLowStock).length;
  };

  const getOutOfStockCount = () => {
    return stockItems.filter(item => item.currentStock === 0).length;
  };

  const startEditing = (productId: string, currentStock: number) => {
    setEditingStock(productId);
    setNewStockValue(currentStock.toString());
  };

  const cancelEditing = () => {
    setEditingStock(null);
    setNewStockValue('');
  };

  const saveStock = (productId: string) => {
    const stockValue = parseInt(newStockValue);
    
    if (isNaN(stockValue) || stockValue < 0) {
      alert('Veuillez entrer une valeur de stock valide');
      return;
    }

    if (!settings.allowNegativeStock && stockValue < 0) {
      alert('Les stocks négatifs ne sont pas autorisés');
      return;
    }

    storage.updateProduct(productId, { stock: stockValue });
    loadProducts();
    cancelEditing();
  };

  const getStockStatusColor = (item: StockItem) => {
    if (item.currentStock === 0) return 'text-red-600 bg-red-50';
    if (item.isLowStock) return 'text-orange-600 bg-orange-50';
    return 'text-green-600 bg-green-50';
  };

  const getStockStatus = (item: StockItem) => {
    if (item.currentStock === 0) return 'Rupture';
    if (item.isLowStock) return 'Stock faible';
    return 'En stock';
  };

  const filteredItems = getFilteredItems();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion du Stock</h1>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-full">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Articles</p>
              <p className="text-2xl font-semibold text-gray-900">{stockItems.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-full">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Valeur Stock</p>
              <p className="text-2xl font-semibold text-gray-900">{getTotalStockValue().toFixed(2)} {settings.currency}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Stock Faible</p>
              <p className="text-2xl font-semibold text-gray-900">{getLowStockCount()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-full">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Rupture Stock</p>
              <p className="text-2xl font-semibold text-gray-900">{getOutOfStockCount()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setFilter('low')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'low'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Stock Faible ({getLowStockCount()})
            </button>
            <button
              onClick={() => setFilter('out')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'out'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Rupture ({getOutOfStockCount()})
            </button>
          </div>
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Produit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock Actuel
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Seuil d'Alerte
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Valeur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredItems.map((item) => {
              const product = products.find(p => p.id === item.productId);
              if (!product) return null;

              return (
                <tr key={item.productId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-10 w-10 object-cover rounded-lg mr-3"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{item.productName}</div>
                        <div className="text-sm text-gray-500">{product.price.toFixed(2)} {settings.currency}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingStock === item.productId ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min={settings.allowNegativeStock ? undefined : "0"}
                          value={newStockValue}
                          onChange={(e) => setNewStockValue(e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          autoFocus
                        />
                        <button
                          onClick={() => saveStock(item.productId)}
                          className="p-1 text-green-600 hover:text-green-800"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <span className={`text-lg font-medium ${
                          item.currentStock === 0 ? 'text-red-600' :
                          item.isLowStock ? 'text-orange-600' : 'text-gray-900'
                        }`}>
                          {item.currentStock}
                        </span>
                        <button
                          onClick={() => startEditing(item.productId, item.currentStock)}
                          className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.lowStockThreshold}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStockStatusColor(item)}`}>
                      {getStockStatus(item)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {(product.price * item.currentStock).toFixed(2)} {settings.currency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => startEditing(item.productId, item.currentStock)}
                      className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Modifier
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Aucun produit trouvé' : 'Aucun produit correspondant au filtre sélectionné'}
          </div>
        )}
      </div>

      {/* Alerts */}
      {settings.lowStockAlert && getLowStockCount() > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-orange-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-orange-700">
                <strong>Attention!</strong> {getLowStockCount()} produit(s) ont un stock faible.
              </p>
            </div>
          </div>
        </div>
      )}

      {getOutOfStockCount() > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <TrendingDown className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                <strong>Alerte!</strong> {getOutOfStockCount()} produit(s) sont en rupture de stock.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};