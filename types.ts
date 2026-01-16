
export type UserRole = 'shopkeeper' | 'customer' | null;

export interface User {
  phoneNumber: string;
  role: UserRole;
  email?: string;
  name?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  threshold: number;
  imageUrl?: string;
  category: string;
  price?: number;
}

export type OrderItemStatus = 'pending' | 'shipped' | 'backordered' | 'unavailable' | 'cancelled';

export interface OrderItem {
  id: string;
  item: string;
  quantity: string;
  price?: number;
  status?: OrderItemStatus;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  status: 'pending' | 'processing' | 'shipped' | 'arrived' | 'completed' | 'cancelled';
  timestamp: Date;
  transcription?: string;
}

export interface CustomerProfile {
  phoneNumber: string;
  name: string;
  orders: Order[];
}

export interface Message {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}
