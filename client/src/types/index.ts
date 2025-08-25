export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  stock: number;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  total: number;
  items: CartItem[];
  created_at: string;
}

export interface Settings {
  id?: number;
  receipt_font_size: number;
  receipt_logo?: string;
  receipt_margin: number;
  currency: string;
  allow_negative_stock: boolean;
  stock_alert_enabled: boolean;
  stock_alert_threshold: number;
}

export interface SalesSummary {
  total_sales: number;
  total_revenue: number;
  average_sale: number;
}

export interface StockValue {
  total_stock_value: number;
}

export interface ChartData {
  period: string;
  sales_count: number;
  total_revenue: number;
}