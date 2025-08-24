import { Product, Receipt, Settings } from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'pos_products',
  RECEIPTS: 'pos_receipts',
  SETTINGS: 'pos_settings',
};

export const storage = {
  // Products
  getProducts: (): Product[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  },

  saveProducts: (products: Product[]) => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  addProduct: (product: Product) => {
    const products = storage.getProducts();
    products.push(product);
    storage.saveProducts(products);
  },

  updateProduct: (id: string, updatedProduct: Partial<Product>) => {
    const products = storage.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedProduct, updatedAt: new Date() };
      storage.saveProducts(products);
    }
  },

  deleteProduct: (id: string) => {
    const products = storage.getProducts().filter(p => p.id !== id);
    storage.saveProducts(products);
  },

  // Receipts
  getReceipts: (): Receipt[] => {
    const data = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
    if (!data) return [];
    return JSON.parse(data).map((receipt: any) => ({
      ...receipt,
      createdAt: new Date(receipt.createdAt)
    }));
  },

  saveReceipts: (receipts: Receipt[]) => {
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts));
  },

  addReceipt: (receipt: Receipt) => {
    const receipts = storage.getReceipts();
    receipts.push(receipt);
    storage.saveReceipts(receipts);
  },

  // Settings
  getSettings: (): Settings => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      return {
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
    }
    return JSON.parse(data);
  },

  saveSettings: (settings: Settings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  // Initialize with sample data
  initializeSampleData: () => {
    const products = storage.getProducts();
    if (products.length === 0) {
      const sampleProducts: Product[] = [
        {
          id: '1',
          name: 'Café Expresso',
          price: 2.50,
          image: 'https://via.placeholder.com/200x200/8B4513/FFFFFF?text=Café',
          stock: 100,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Croissant',
          price: 1.80,
          image: 'https://via.placeholder.com/200x200/D2B48C/FFFFFF?text=Croissant',
          stock: 50,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '3',
          name: 'Sandwich Jambon',
          price: 4.50,
          image: 'https://via.placeholder.com/200x200/F4A460/FFFFFF?text=Sandwich',
          stock: 30,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '4',
          name: 'Jus d\'Orange',
          price: 3.00,
          image: 'https://via.placeholder.com/200x200/FFA500/FFFFFF?text=Jus',
          stock: 25,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '5',
          name: 'Salade César',
          price: 6.80,
          image: 'https://via.placeholder.com/200x200/90EE90/FFFFFF?text=Salade',
          stock: 20,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      storage.saveProducts(sampleProducts);
    }
  }
};