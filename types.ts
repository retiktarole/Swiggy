
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'RESTAURANT_OWNER';
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  isVeg: boolean;
  rating: number;
  category: string;
  image: string;
}

export interface Restaurant {
  id: string;
  name: string;
  ownerId?: string;
  cuisine: string[];
  rating: number;
  deliveryTime: string;
  costForTwo: number;
  image: string;
  distance: string;
  menu: MenuItem[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  restaurantId: string;
}

export type OrderStatus = 'PENDING' | 'ACCEPTED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED';

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  timestamp: string;
  restaurantId: string;
  restaurantName: string;
}

export interface AppState {
  restaurants: Restaurant[];
  selectedRestaurant: Restaurant | null;
  cart: CartItem[];
  orders: Order[];
  searchQuery: string;
  isAssistantOpen: boolean;
  user: User | null;
}
