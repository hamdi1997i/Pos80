import React, { useState, useEffect } from 'react';
import { Receipt, Settings } from '../types';
import { storage } from '../utils/storage';
import { Eye, Printer, Calendar, TrendingUp, Euro } from 'lucide-react';

interface SalesStats {
  today: { total: number; count: number };
  thisWeek: { total: number; count: number };
  thisMonth: { total: number; count: number };
  thisYear: { total: number; count: number };
}

export const HistoryPage: React.FC = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [settings, setSettings] = useState<Settings>(storage.getSettings());
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [dateFilter, setDateFilter] = useState('all');
  const [salesStats, setSalesStats] = useState<SalesStats>({
    today: { total: 0, count: 0 },
    thisWeek: { total: 0, count: 0 },
    thisMonth: { total: 0, count: 0 },
    thisYear: { total: 0, count: 0 }
  });

  useEffect(() => {
    loadReceipts();
  }, []);

  useEffect(() => {
    calculateSalesStats();
  }, [receipts]);

  const loadReceipts = () => {
    const allReceipts = storage.getReceipts();
    setReceipts(allReceipts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  };

  const calculateSalesStats = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYearStart = new Date(now.getFullYear(), 0, 1);

    const stats: SalesStats = {
      today: { total: 0, count: 0 },
      thisWeek: { total: 0, count: 0 },
      thisMonth: { total: 0, count: 0 },
      thisYear: { total: 0, count: 0 }
    };

    receipts.forEach(receipt => {
      const receiptDate = new Date(receipt.createdAt);
      
      if (receiptDate >= today) {
        stats.today.total += receipt.total;
        stats.today.count++;
      }
      
      if (receiptDate >= thisWeekStart) {
        stats.thisWeek.total += receipt.total;
        stats.thisWeek.count++;
      }
      
      if (receiptDate >= thisMonthStart) {
        stats.thisMonth.total += receipt.total;
        stats.thisMonth.count++;
      }
      
      if (receiptDate >= thisYearStart) {
        stats.thisYear.total += receipt.total;
        stats.thisYear.count++;
      }
    });

    setSalesStats(stats);
  };

  const getFilteredReceipts = () => {
    const now = new Date();
    
    switch (dateFilter) {
      case 'today':
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return receipts.filter(receipt => new Date(receipt.createdAt) >= today);
      
      case 'week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return receipts.filter(receipt => new Date(receipt.createdAt) >= weekStart);
      
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return receipts.filter(receipt => new Date(receipt.createdAt) >= monthStart);
      
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        return receipts.filter(receipt => new Date(receipt.createdAt) >= yearStart);
      
      default:
        return receipts;
    }
  };

  const viewReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setShowReceiptModal(true);
  };

  const printReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setShowReceiptModal(true);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const filteredReceipts = getFilteredReceipts();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Historique des Ventes</h1>
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-gray-500" />
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Toutes les périodes</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="year">Cette année</option>
          </select>
        </div>
      </div>

      {/* Sales Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Aujourd'hui</p>
              <p className="text-2xl font-semibold text-gray-900">{salesStats.today.total.toFixed(2)} {settings.currency}</p>
              <p className="text-sm text-gray-500">{salesStats.today.count} ventes</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Cette Semaine</p>
              <p className="text-2xl font-semibold text-gray-900">{salesStats.thisWeek.total.toFixed(2)} {settings.currency}</p>
              <p className="text-sm text-gray-500">{salesStats.thisWeek.count} ventes</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Ce Mois</p>
              <p className="text-2xl font-semibold text-gray-900">{salesStats.thisMonth.total.toFixed(2)} {settings.currency}</p>
              <p className="text-sm text-gray-500">{salesStats.thisMonth.count} ventes</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-full">
              <Euro className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Cette Année</p>
              <p className="text-2xl font-semibold text-gray-900">{salesStats.thisYear.total.toFixed(2)} {settings.currency}</p>
              <p className="text-sm text-gray-500">{salesStats.thisYear.count} ventes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Reçus ({filteredReceipts.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  N° Reçu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Articles
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total HT
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  TVA
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total TTC
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReceipts.map((receipt) => (
                <tr key={receipt.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{receipt.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(receipt.createdAt).toLocaleString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {receipt.items.reduce((sum, item) => sum + item.quantity, 0)} articles
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {receipt.subtotal.toFixed(2)} {settings.currency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {receipt.tax.toFixed(2)} {settings.currency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {receipt.total.toFixed(2)} {settings.currency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => viewReceipt(receipt)}
                      className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </button>
                    <button
                      onClick={() => printReceipt(receipt)}
                      className="text-green-600 hover:text-green-900 inline-flex items-center"
                    >
                      <Printer className="h-4 w-4 mr-1" />
                      Imprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredReceipts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Aucun reçu trouvé pour la période sélectionnée
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceiptModal && selectedReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4 no-print">
              <h3 className="text-lg font-semibold">Reçu #{selectedReceipt.id}</h3>
              <div className="space-x-2">
                <button
                  onClick={() => window.print()}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                >
                  <Printer className="h-4 w-4 inline mr-1" />
                  Imprimer
                </button>
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>

            {/* Receipt Content */}
            <div className="print-area" style={{ fontSize: `${settings.receiptTemplate.fontSize}px` }}>
              <div className="text-center mb-4">
                {settings.receiptTemplate.logo && (
                  <img src={settings.receiptTemplate.logo} alt="Logo" className="h-16 mx-auto mb-2" />
                )}
                <h2 className="text-xl font-bold">POS Caisse</h2>
                <p className="text-sm text-gray-600">Reçu de vente</p>
              </div>

              <div className="border-t border-b py-2 mb-2">
                <p className="text-sm">Reçu N°: {selectedReceipt.id}</p>
                <p className="text-sm">Date: {selectedReceipt.createdAt.toLocaleString('fr-FR')}</p>
              </div>

              <div className="space-y-1 mb-4">
                {selectedReceipt.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-gray-600">{item.quantity} x {item.product.price.toFixed(2)} {settings.currency}</p>
                    </div>
                    <p className="font-medium">{(item.quantity * item.product.price).toFixed(2)} {settings.currency}</p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Sous-total:</span>
                  <span>{selectedReceipt.subtotal.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA ({(selectedReceipt.taxRate * 100).toFixed(0)}%):</span>
                  <span>{selectedReceipt.tax.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-1">
                  <span>Total:</span>
                  <span>{selectedReceipt.total.toFixed(2)} {settings.currency}</span>
                </div>
              </div>

              <div className="text-center mt-4 text-sm text-gray-600">
                <p>Merci de votre visite!</p>
                <p>À bientôt</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};