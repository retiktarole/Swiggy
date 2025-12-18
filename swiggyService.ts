
import { MOCK_RESTAURANTS } from './data';
import { Restaurant, MenuItem, Order, CartItem, OrderStatus } from './types';

class SwiggyService {
  private restaurants: Restaurant[] = [...MOCK_RESTAURANTS];
  private activeOrders: Order[] = [];
  private orderCallbacks: ((order: Order) => void)[] = [];

  onOrderUpdate(callback: (order: Order) => void) {
    this.orderCallbacks.push(callback);
  }

  async searchRestaurants(query?: string, cuisine?: string): Promise<Restaurant[]> {
    let results = this.restaurants;
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(r => 
        r.name.toLowerCase().includes(q) || 
        r.cuisine.some(c => c.toLowerCase().includes(q))
      );
    }
    if (cuisine) {
      const c = cuisine.toLowerCase();
      results = results.filter(r => r.cuisine.some(item => item.toLowerCase().includes(c)));
    }
    return results;
  }

  // Order Management
  async placeOrder(userId: string, items: CartItem[]): Promise<Order | { error: string }> {
    if (items.length === 0) return { error: "No items in cart" };
    
    const restaurant = this.restaurants.find(r => r.id === items[0].restaurantId);
    if (!restaurant) return { error: "Restaurant not found" };

    const total = items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const newOrder: Order = {
      id: `ord-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      items,
      total,
      status: 'PENDING',
      timestamp: new Date().toLocaleTimeString(),
      restaurantId: restaurant.id,
      restaurantName: restaurant.name
    };

    this.activeOrders.unshift(newOrder);
    this.simulateOrderWorkflow(newOrder.id);
    return newOrder;
  }

  private simulateOrderWorkflow(orderId: string) {
    const statuses: OrderStatus[] = ['ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    let currentStep = 0;

    const interval = setInterval(() => {
      const order = this.activeOrders.find(o => o.id === orderId);
      if (order && currentStep < statuses.length) {
        order.status = statuses[currentStep];
        this.orderCallbacks.forEach(cb => cb({ ...order }));
        currentStep++;
      } else {
        clearInterval(interval);
      }
    }, 15000); // 15s per state transition
  }

  async getActiveOrders(userId?: string): Promise<Order[]> {
    return userId ? this.activeOrders.filter(o => o.userId === userId) : this.activeOrders;
  }

  // Menu Management
  async updateMenu(restaurantId: string, menu: MenuItem[]): Promise<boolean> {
    const idx = this.restaurants.findIndex(r => r.id === restaurantId);
    if (idx !== -1) {
      this.restaurants[idx] = { ...this.restaurants[idx], menu };
      return true;
    }
    return false;
  }

  async addMenuItem(restaurantId: string, item: Omit<MenuItem, 'id'>): Promise<MenuItem | null> {
    const res = this.restaurants.find(r => r.id === restaurantId);
    if (res) {
      const newItem = { ...item, id: `m-${Math.random().toString(36).substr(2, 5)}` };
      res.menu.push(newItem);
      return newItem;
    }
    return null;
  }

  async deleteMenuItem(restaurantId: string, itemId: string): Promise<boolean> {
    const res = this.restaurants.find(r => r.id === restaurantId);
    if (res) {
      res.menu = res.menu.filter(m => m.id !== itemId);
      return true;
    }
    return false;
  }
}

export const swiggyService = new SwiggyService();
