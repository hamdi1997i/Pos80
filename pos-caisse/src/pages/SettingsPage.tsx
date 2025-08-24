import React, { useState, useEffect } from 'react';
import { Settings } from '../types';
import { storage } from '../utils/storage';
import { Save, Upload, Eye, RotateCcw } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Settings>(storage.getSettings());
  const [previewSettings, setPreviewSettings] = useState<Settings>(storage.getSettings());
  const [showPreview, setShowPreview] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    setSettings(storage.getSettings());
    setPreviewSettings(storage.getSettings());
  }, []);

  const handleInputChange = (field: keyof Settings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleReceiptTemplateChange = (field: keyof Settings['receiptTemplate'], value: any) => {
    setSettings(prev => ({
      ...prev,
      receiptTemplate: {
        ...prev.receiptTemplate,
        [field]: value
      }
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const logoUrl = e.target?.result as string;
        handleReceiptTemplateChange('logo', logoUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveSettings = () => {
    storage.saveSettings(settings);
    setPreviewSettings(settings);
    alert('Paramètres sauvegardés avec succès!');
  };

  const resetToDefaults = () => {
    if (window.confirm('Êtes-vous sûr de vouloir restaurer les paramètres par défaut?')) {
      const defaultSettings: Settings = {
        currency: '€',
        taxRate: 0.20,
        allowNegativeStock: false,
        lowStockAlert: true,
        lowStockThreshold: 10,
        receiptTemplate: {
          fontSize: 12,
          logo: '',
          marginTop: 20,
          marginBottom: 20,
          marginLeft: 20,
          marginRight: 20,
        },
      };
      setSettings(defaultSettings);
    }
  };

  const previewReceipt = () => {
    setPreviewSettings(settings);
    setShowPreview(true);
  };

  // Sample receipt data for preview
  const sampleReceipt = {
    id: '123456',
    createdAt: new Date(),
    items: [
      { product: { name: 'Café Expresso', price: 2.50 }, quantity: 2 },
      { product: { name: 'Croissant', price: 1.80 }, quantity: 1 },
    ],
    subtotal: 6.80,
    tax: 1.36,
    total: 8.16,
    taxRate: settings.taxRate
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
        <div className="space-x-2">
          <button
            onClick={previewReceipt}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center"
          >
            <Eye className="h-4 w-4 mr-2" />
            Aperçu Reçu
          </button>
          <button
            onClick={resetToDefaults}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Défaut
          </button>
          <button
            onClick={saveSettings}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            Sauvegarder
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Paramètres Généraux</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Devise
              </label>
              <select
                value={settings.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="€">Euro (€)</option>
                <option value="$">Dollar ($)</option>
                <option value="£">Livre (£)</option>
                <option value="¥">Yen (¥)</option>
                <option value="CHF">Franc Suisse (CHF)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Taux de TVA (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={settings.taxRate}
                onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Valeur entre 0 et 1 (ex: 0.20 pour 20%)
              </p>
            </div>
          </div>
        </div>

        {/* Stock Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Gestion du Stock</h2>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="allowNegativeStock"
                checked={settings.allowNegativeStock}
                onChange={(e) => handleInputChange('allowNegativeStock', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="allowNegativeStock" className="ml-2 text-sm text-gray-700">
                Autoriser les stocks négatifs
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="lowStockAlert"
                checked={settings.lowStockAlert}
                onChange={(e) => handleInputChange('lowStockAlert', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="lowStockAlert" className="ml-2 text-sm text-gray-700">
                Alertes de stock faible
              </label>
            </div>

            {settings.lowStockAlert && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Seuil d'alerte de stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.lowStockThreshold}
                  onChange={(e) => handleInputChange('lowStockThreshold', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>

        {/* Receipt Template Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Modèle de Reçu</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Taille de police (px)
                </label>
                <input
                  type="number"
                  min="8"
                  max="24"
                  value={settings.receiptTemplate.fontSize}
                  onChange={(e) => handleReceiptTemplateChange('fontSize', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Logo
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="url"
                    placeholder="Ou entrez une URL d'image"
                    value={settings.receiptTemplate.logo}
                    onChange={(e) => handleReceiptTemplateChange('logo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {settings.receiptTemplate.logo && (
                    <div className="mt-2">
                      <img
                        src={settings.receiptTemplate.logo}
                        alt="Logo aperçu"
                        className="h-16 w-auto border rounded"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marge supérieure (px)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.receiptTemplate.marginTop}
                  onChange={(e) => handleReceiptTemplateChange('marginTop', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marge inférieure (px)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.receiptTemplate.marginBottom}
                  onChange={(e) => handleReceiptTemplateChange('marginBottom', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marge gauche (px)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.receiptTemplate.marginLeft}
                  onChange={(e) => handleReceiptTemplateChange('marginLeft', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marge droite (px)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.receiptTemplate.marginRight}
                  onChange={(e) => handleReceiptTemplateChange('marginRight', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Aperçu du Reçu</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors"
              >
                Fermer
              </button>
            </div>

            {/* Receipt Preview */}
            <div 
              className="border p-4 bg-gray-50"
              style={{ 
                fontSize: `${previewSettings.receiptTemplate.fontSize}px`,
                marginTop: `${previewSettings.receiptTemplate.marginTop}px`,
                marginBottom: `${previewSettings.receiptTemplate.marginBottom}px`,
                marginLeft: `${previewSettings.receiptTemplate.marginLeft}px`,
                marginRight: `${previewSettings.receiptTemplate.marginRight}px`
              }}
            >
              <div className="text-center mb-4">
                {previewSettings.receiptTemplate.logo && (
                  <img 
                    src={previewSettings.receiptTemplate.logo} 
                    alt="Logo" 
                    className="h-16 mx-auto mb-2" 
                  />
                )}
                <h2 className="text-xl font-bold">POS Caisse</h2>
                <p className="text-sm text-gray-600">Reçu de vente</p>
              </div>

              <div className="border-t border-b py-2 mb-2">
                <p className="text-sm">Reçu N°: {sampleReceipt.id}</p>
                <p className="text-sm">Date: {sampleReceipt.createdAt.toLocaleString('fr-FR')}</p>
              </div>

              <div className="space-y-1 mb-4">
                {sampleReceipt.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-gray-600">{item.quantity} x {item.product.price.toFixed(2)} {previewSettings.currency}</p>
                    </div>
                    <p className="font-medium">{(item.quantity * item.product.price).toFixed(2)} {previewSettings.currency}</p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Sous-total:</span>
                  <span>{sampleReceipt.subtotal.toFixed(2)} {previewSettings.currency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA ({(sampleReceipt.taxRate * 100).toFixed(0)}%):</span>
                  <span>{sampleReceipt.tax.toFixed(2)} {previewSettings.currency}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-1">
                  <span>Total:</span>
                  <span>{sampleReceipt.total.toFixed(2)} {previewSettings.currency}</span>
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