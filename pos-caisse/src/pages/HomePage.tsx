import React, { useState, useEffect } from 'react';
import { Product, CartItem, Receipt, Settings } from '../types';
import { storage } from '../utils/storage';
import { Minus, Plus, ShoppingCart, Printer, Trash2 } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<Settings>(storage.getSettings());
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    setProducts(storage.getProducts());
  }, []);

  const addToCart = (product: Product) => {
    if (!settings.allowNegativeStock && product.stock <= 0) {
      alert('Produit en rupture de stock!');
      return;
    }

    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      if (!settings.allowNegativeStock && existingItem.quantity >= product.stock) {
        alert('Stock insuffisant!');
        return;
      }
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.product.id !== productId));
      return;
    }

    const product = products.find(p => p.id === productId);
    if (product && !settings.allowNegativeStock && newQuantity > product.stock) {
      alert('Stock insuffisant!');
      return;
    }

    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = subtotal * settings.taxRate;
    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number((subtotal + tax).toFixed(2))
    };
  };

  const generateReceipt = () => {
    if (cart.length === 0) {
      alert('Le panier est vide!');
      return;
    }

    const { subtotal, tax, total } = calculateTotal();
    
    const receipt: Receipt = {
      id: Date.now().toString(),
      items: [...cart],
      total,
      subtotal,
      tax,
      taxRate: settings.taxRate,
      createdAt: new Date()
    };

    // Update stock
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.product.id === product.id);
      if (cartItem) {
        return {
          ...product,
          stock: product.stock - cartItem.quantity,
          updatedAt: new Date()
        };
      }
      return product;
    });

    storage.saveProducts(updatedProducts);
    storage.addReceipt(receipt);
    setProducts(updatedProducts);
    setCurrentReceipt(receipt);
    setShowReceipt(true);
    setCart([]);
  };

  const printReceipt = () => {
    window.print();
  };

  const { subtotal, tax, total } = calculateTotal();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Caisse Enregistreuse</h1>
        <div className="text-right">
          <p className="text-sm text-gray-500">Total Articles: {cart.reduce((sum, item) => sum + item.quantity, 0)}</p>
          <p className="text-2xl font-bold text-blue-600">{total.toFixed(2)} {settings.currency}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Produits</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => addToCart(product)}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-32 object-cover"
                />
                <div className="p-3">
                  <h3 className="font-medium text-sm mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-lg font-bold text-blue-600">{product.price.toFixed(2)} {settings.currency}</p>
                  <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                  {product.stock <= settings.lowStockThreshold && settings.lowStockAlert && (
                    <p className="text-xs text-red-500 font-medium">Stock faible!</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shopping Cart */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-4 sticky top-4">
            <div className="flex items-center mb-4">
              <ShoppingCart className="h-6 w-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold">Panier</h2>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Panier vide</p>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between border-b pb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.product.name}</p>
                      <p className="text-xs text-gray-500">{item.product.price.toFixed(2)} {settings.currency}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 rounded-full hover:bg-gray-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 rounded-full hover:bg-gray-100"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 rounded-full hover:bg-red-100 text-red-600 ml-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t pt-4 mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Sous-total:</span>
                  <span>{subtotal.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA ({(settings.taxRate * 100).toFixed(0)}%):</span>
                  <span>{tax.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>{total.toFixed(2)} {settings.currency}</span>
                </div>
                <button
                  onClick={generateReceipt}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Générer Reçu
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && currentReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4 no-print">
              <h3 className="text-lg font-semibold">Reçu Généré</h3>
              <div className="space-x-2">
                <button
                  onClick={printReceipt}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                >
                  <Printer className="h-4 w-4 inline mr-1" />
                  Imprimer
                </button>
                <button
                  onClick={() => setShowReceipt(false)}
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
                <p className="text-sm">Reçu N°: {currentReceipt.id}</p>
                <p className="text-sm">Date: {currentReceipt.createdAt.toLocaleString('fr-FR')}</p>
              </div>

              <div className="space-y-1 mb-4">
                {currentReceipt.items.map((item, index) => (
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
                  <span>{currentReceipt.subtotal.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA ({(currentReceipt.taxRate * 100).toFixed(0)}%):</span>
                  <span>{currentReceipt.tax.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-1">
                  <span>Total:</span>
                  <span>{currentReceipt.total.toFixed(2)} {settings.currency}</span>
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