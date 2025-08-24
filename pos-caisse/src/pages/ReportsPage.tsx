import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { Product, Receipt, Settings } from '../types';
import { storage } from '../utils/storage';
import { BarChart3, TrendingUp, Package, Euro, Calendar } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface SalesData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string | string[];
    borderColor?: string;
    borderWidth?: number;
  }[];
}

interface ProductSalesData {
  productName: string;
  quantity: number;
  revenue: number;
}

export const ReportsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [settings, setSettings] = useState<Settings>(storage.getSettings());
  const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'>('daily');
  const [salesData, setSalesData] = useState<SalesData>({ labels: [], datasets: [] });
  const [productSalesData, setProductSalesData] = useState<ProductSalesData[]>([]);
  const [stockValueData, setStockValueData] = useState<SalesData>({ labels: [], datasets: [] });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    generateReports();
  }, [receipts, products, timeRange]);

  const loadData = () => {
    setProducts(storage.getProducts());
    setReceipts(storage.getReceipts());
    setSettings(storage.getSettings());
  };

  const generateReports = () => {
    generateSalesReport();
    generateProductSalesReport();
    generateStockValueReport();
  };

  const generateSalesReport = () => {
    const now = new Date();
    const labels: string[] = [];
    const salesValues: number[] = [];
    const quantityValues: number[] = [];

    // Generate labels and calculate sales for the specified time range
    for (let i = 6; i >= 0; i--) {
      let startDate: Date;
      let endDate: Date;
      let label: string;

      switch (timeRange) {
        case 'daily':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
          label = startDate.toLocaleDateString('fr-FR', { weekday: 'short', month: 'short', day: 'numeric' });
          break;
        
        case 'weekly':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7));
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7) + 7);
          label = `Sem ${Math.ceil(startDate.getDate() / 7)}`;
          break;
        
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
          endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
          label = startDate.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
          break;
        
        case 'quarterly':
          const quarter = Math.floor(now.getMonth() / 3) - i;
          startDate = new Date(now.getFullYear(), quarter * 3, 1);
          endDate = new Date(now.getFullYear(), (quarter + 1) * 3, 1);
          label = `T${quarter + 1} ${startDate.getFullYear()}`;
          break;
        
        case 'yearly':
          startDate = new Date(now.getFullYear() - i, 0, 1);
          endDate = new Date(now.getFullYear() - i + 1, 0, 1);
          label = startDate.getFullYear().toString();
          break;
        
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
          label = startDate.toLocaleDateString('fr-FR');
      }

      const periodReceipts = receipts.filter(receipt => {
        const receiptDate = new Date(receipt.createdAt);
        return receiptDate >= startDate && receiptDate < endDate;
      });

      const totalSales = periodReceipts.reduce((sum, receipt) => sum + receipt.total, 0);
      const totalQuantity = periodReceipts.reduce((sum, receipt) => 
        sum + receipt.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
      );

      labels.push(label);
      salesValues.push(totalSales);
      quantityValues.push(totalQuantity);
    }

    setSalesData({
      labels,
      datasets: [
        {
          label: `Chiffre d'affaires (${settings.currency})`,
          data: salesValues,
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
        {
          label: 'Nombre d\'articles vendus',
          data: quantityValues,
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 1,
        },
      ],
    });
  };

  const generateProductSalesReport = () => {
    const productSales: { [key: string]: ProductSalesData } = {};

    receipts.forEach(receipt => {
      receipt.items.forEach(item => {
        if (!productSales[item.product.id]) {
          productSales[item.product.id] = {
            productName: item.product.name,
            quantity: 0,
            revenue: 0,
          };
        }
        productSales[item.product.id].quantity += item.quantity;
        productSales[item.product.id].revenue += item.quantity * item.product.price;
      });
    });

    const sortedProducts = Object.values(productSales).sort((a, b) => b.quantity - a.quantity);
    setProductSalesData(sortedProducts);
  };

  const generateStockValueReport = () => {
    const categories = ['Stock Actuel', 'Stock Faible', 'Rupture de Stock'];
    const stockValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);
    const lowStockValue = products
      .filter(product => product.stock <= settings.lowStockThreshold && product.stock > 0)
      .reduce((sum, product) => sum + (product.price * product.stock), 0);
    const outOfStockCount = products.filter(product => product.stock === 0).length;

    setStockValueData({
      labels: categories,
      datasets: [
        {
          label: 'Valeur du stock',
          data: [stockValue, lowStockValue, outOfStockCount],
          backgroundColor: [
            'rgba(34, 197, 94, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
          ],
        },
      ],
    });
  };

  const getTotalStockValue = () => {
    return products.reduce((total, product) => total + (product.price * product.stock), 0);
  };

  const getTotalSales = () => {
    return receipts.reduce((total, receipt) => total + receipt.total, 0);
  };

  const getAverageSale = () => {
    if (receipts.length === 0) return 0;
    return getTotalSales() / receipts.length;
  };

  const getTopSellingProduct = () => {
    if (productSalesData.length === 0) return 'Aucun';
    return productSalesData[0].productName;
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Analyse des Ventes',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Répartition du Stock par Statut',
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Rapports et Analyses</h1>
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-gray-500" />
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="daily">Quotidien</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuel</option>
            <option value="quarterly">Trimestriel</option>
            <option value="yearly">Annuel</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-full">
              <Euro className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">CA Total</p>
              <p className="text-2xl font-semibold text-gray-900">{getTotalSales().toFixed(2)} {settings.currency}</p>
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
            <div className="p-2 bg-yellow-100 rounded-full">
              <BarChart3 className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Vente Moyenne</p>
              <p className="text-2xl font-semibold text-gray-900">{getAverageSale().toFixed(2)} {settings.currency}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Top Produit</p>
              <p className="text-lg font-semibold text-gray-900 truncate">{getTopSellingProduct()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Évolution des Ventes</h3>
          {salesData.labels.length > 0 ? (
            <Bar data={salesData} options={chartOptions} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              Aucune donnée de vente disponible
            </div>
          )}
        </div>

        {/* Stock Status Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">État du Stock</h3>
          {stockValueData.labels.length > 0 ? (
            <Pie data={stockValueData} options={pieChartOptions} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              Aucune donnée de stock disponible
            </div>
          )}
        </div>
      </div>

      {/* Product Sales Table */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Top Produits Vendus</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rang
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantité Vendue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chiffre d'Affaires
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Part du CA
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {productSalesData.slice(0, 10).map((product, index) => {
                const totalRevenue = getTotalSales();
                const revenueShare = totalRevenue > 0 ? (product.revenue / totalRevenue) * 100 : 0;
                
                return (
                  <tr key={product.productName} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {product.revenue.toFixed(2)} {settings.currency}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {revenueShare.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {productSalesData.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Aucune donnée de vente de produit disponible
            </div>
          )}
        </div>
      </div>
    </div>
  );
};