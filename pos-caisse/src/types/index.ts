export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Receipt {
  id: string;
  items: CartItem[];
  total: number;
  createdAt: Date;
  taxRate: number;
  subtotal: number;
  tax: number;
}

export interface SalesReport {
  daily: {
    date: string;
    total: number;
    count: number;
  }[];
  weekly: {
    week: string;
    total: number;
    count: number;
  }[];
  monthly: {
    month: string;
    total: number;
    count: number;
  }[];
  yearly: {
    year: string;
    total: number;
    count: number;
  }[];
}

export interface Settings {
  currency: string;
  taxRate: number;
  allowNegativeStock: boolean;
  lowStockAlert: boolean;
  lowStockThreshold: number;
  receiptTemplate: {
    fontSize: number;
    logo: string;
    marginTop: number;
    marginBottom: number;
    marginLeft: number;
    marginRight: number;
  };
}

export interface StockItem {
  productId: string;
  productName: string;
  currentStock: number;
  lowStockThreshold: number;
  isLowStock: boolean;
}