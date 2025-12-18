
import { User } from './types';

class AuthService {
  private users: User[] = [
    { id: 'u1', name: 'John Doe', email: 'john@example.com', role: 'CUSTOMER' },
    { id: 'u2', name: 'Admin Partner', email: 'partner@swiggy.com', role: 'RESTAURANT_OWNER' }
  ];
  private currentUser: User | null = null;

  async login(email: string, password: string): Promise<User | { error: string }> {
    // Simulated auth check
    const user = this.users.find(u => u.email === email);
    if (user) {
      this.currentUser = user;
      localStorage.setItem('swiggy_session', JSON.stringify(user));
      return user;
    }
    return { error: 'Invalid credentials' };
  }

  async register(name: string, email: string, role: 'CUSTOMER' | 'RESTAURANT_OWNER'): Promise<User> {
    const newUser: User = { id: `u-${Math.random().toString(36).substr(2, 5)}`, name, email, role };
    this.users.push(newUser);
    this.currentUser = newUser;
    localStorage.setItem('swiggy_session', JSON.stringify(newUser));
    return newUser;
  }

  async resetPassword(email: string): Promise<boolean> {
    console.log(`[AUTH] Reset link sent to ${email}`);
    return true;
  }

  getCurrentUser(): User | null {
    if (!this.currentUser) {
      const saved = localStorage.getItem('swiggy_session');
      if (saved) this.currentUser = JSON.parse(saved);
    }
    return this.currentUser;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('swiggy_session');
  }
}

export const authService = new AuthService();
