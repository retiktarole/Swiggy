
import React, { useState, useEffect, useRef } from 'react';
import { swiggyService } from './swiggyService';
import { authService } from './authService';
import { chatWithAssistant } from './geminiService';
import { Restaurant, MenuItem, CartItem, Order, User } from './types';
import { 
  Search, 
  ShoppingCart, 
  MessageCircle, 
  Star, 
  Clock, 
  ChevronRight, 
  X, 
  Plus, 
  Minus,
  Navigation,
  CheckCircle2,
  Terminal,
  User as UserIcon,
  LogOut,
  Settings,
  Store,
  ChefHat,
  Trash2,
  AlertCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER' | 'RESET'>('LOGIN');
  const [view, setView] = useState<'CUSTOMER' | 'MERCHANT'>('CUSTOMER');
  
  // Form states
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  // Chat/Logs
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mcpLogs, setMcpLogs] = useState<{ name: string, args: any, time: string }[]>([]);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const curr = authService.getCurrentUser();
    setUser(curr);
    loadRestaurants();
    loadOrders(curr?.id);

    swiggyService.onOrderUpdate((updated) => {
      setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    });
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const loadRestaurants = async (q?: string) => {
    const data = await swiggyService.searchRestaurants(q);
    setRestaurants(data);
  };

  const loadOrders = async (uid?: string) => {
    const data = await swiggyService.getActiveOrders(uid);
    setOrders(data);
  };

  const handleAuth = async () => {
    if (authMode === 'LOGIN') {
      const res = await authService.login(email, password);
      if ('id' in res) {
        setUser(res);
        setShowAuthModal(false);
        loadOrders(res.id);
      } else {
        alert(res.error);
      }
    } else if (authMode === 'REGISTER') {
      const role = email.includes('partner') ? 'RESTAURANT_OWNER' : 'CUSTOMER';
      const res = await authService.register(name, email, role);
      setUser(res);
      setShowAuthModal(false);
    } else if (authMode === 'RESET') {
      await authService.resetPassword(email);
      alert("Reset link sent!");
      setAuthMode('LOGIN');
    }
  };

  const addToCart = (item: MenuItem, resId: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1, restaurantId: resId }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing && existing.quantity > 1) return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
      return prev.filter(i => i.id !== id);
    });
  };

  const placeOrder = async () => {
    if (!user) return setShowAuthModal(true);
    const res = await swiggyService.placeOrder(user.id, cart);
    if ('id' in res) {
      setOrders(prev => [res as Order, ...prev]);
      setCart([]);
    }
  };

  const handleAssistantSend = async () => {
    if (!userInput.trim()) return;
    const msg = userInput;
    setUserInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: msg }]);
    setIsTyping(true);

    try {
      const response = await chatWithAssistant(msg, chatHistory, user, (name, args) => {
        setMcpLogs(prev => [{ name, args, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
        if (name === 'searchRestaurants') loadRestaurants(args.query);
        if (name === 'addMenuItem') loadRestaurants();
      });
      setChatHistory(prev => [...prev, { role: 'model', content: response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'model', content: "MCP Server Connection Error." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const cartTotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-white border-r border-gray-200 p-4 flex flex-col shrink-0">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-10 h-10 bg-swiggy-orange rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
          <span className="text-xl font-bold tracking-tight">SWIGGY <span className="text-swiggy-orange">MCP</span></span>
        </div>

        <nav className="space-y-1 mb-8">
          <button 
            onClick={() => setView('CUSTOMER')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${view === 'CUSTOMER' ? 'bg-orange-50 text-swiggy-orange' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <ShoppingCart size={18} /> Food Ordering
          </button>
          {user?.role === 'RESTAURANT_OWNER' && (
            <button 
              onClick={() => setView('MERCHANT')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${view === 'MERCHANT' ? 'bg-orange-50 text-swiggy-orange' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <ChefHat size={18} /> Merchant Portal
            </button>
          )}
        </nav>

        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            <Terminal size={12} /> Server Runtime
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 bg-slate-900 rounded-xl p-3 font-mono text-[10px] text-green-400 border border-slate-800 scrollbar-hide">
            {mcpLogs.length === 0 && <div className="text-slate-600 italic">Waiting for MCP traffic...</div>}
            {mcpLogs.map((log, i) => (
              <div key={i} className="border-b border-slate-800 pb-2">
                <div className="text-yellow-500 opacity-80">{log.name}</div>
                <div className="text-slate-400 text-[9px] truncate">{JSON.stringify(log.args)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"><UserIcon size={20}/></div>
                <div>
                  <div className="text-sm font-bold text-gray-800">{user.name}</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase">{user.role}</div>
                </div>
              </div>
              <button onClick={() => { authService.logout(); setUser(null); }} className="text-gray-400 hover:text-red-500"><LogOut size={18}/></button>
            </div>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="w-full bg-swiggy-orange text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-swiggy-orange/20">Sign In</button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen relative scrollbar-hide">
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 z-30 px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Search dish or restaurant" 
              className="w-full bg-gray-100 border-none rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-swiggy-orange outline-none"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); loadRestaurants(e.target.value); }}
            />
          </div>
          <div className="flex items-center gap-6 ml-4">
             <div className="relative cursor-pointer" onClick={() => setIsAssistantOpen(true)}>
                <div className="bg-gray-100 p-2.5 rounded-full hover:bg-orange-50 transition-colors">
                  <ShoppingCart className="text-gray-600 hover:text-swiggy-orange" size={20} />
                </div>
                {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-swiggy-orange text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cart.length}</span>}
             </div>
          </div>
        </header>

        <div className="px-4 md:px-8 py-8">
          {view === 'CUSTOMER' ? (
            <>
              {orders.length > 0 && (
                <div className="mb-10">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">Live Order Status</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="font-bold text-gray-800">{order.restaurantName}</div>
                            <div className="text-xs text-gray-400 font-medium">Order #{order.id.split('-')[1]}</div>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-swiggy-orange'}`}>
                            {order.status}
                          </div>
                        </div>
                        <div className="relative pt-1">
                          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-orange-100">
                             <div 
                                style={{ width: order.status === 'PENDING' ? '10%' : order.status === 'ACCEPTED' ? '30%' : order.status === 'PREPARING' ? '50%' : order.status === 'OUT_FOR_DELIVERY' ? '80%' : '100%' }} 
                                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-swiggy-orange transition-all duration-1000"
                             />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-black text-gray-800">Top Rated Places</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
                  {restaurants.map(res => (
                    <div key={res.id} onClick={() => setSelectedRestaurant(res)} className="group cursor-pointer">
                      <div className="relative aspect-[4/3] rounded-3xl overflow-hidden mb-4 shadow-lg">
                        <img src={res.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute top-4 right-4 bg-white/95 px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold"><Star size={12} className="fill-swiggy-orange text-swiggy-orange" />{res.rating}</div>
                      </div>
                      <h3 className="font-bold text-gray-800 text-lg group-hover:text-swiggy-orange">{res.name}</h3>
                      <p className="text-gray-400 text-sm truncate">{res.cuisine.join(', ')}</p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <MerchantView user={user!} restaurants={restaurants} onUpdate={() => loadRestaurants()} />
          )}
        </div>

        {/* Auth Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 animate-in fade-in zoom-in duration-200">
               <div className="flex justify-between items-center mb-8">
                 <h2 className="text-2xl font-black">{authMode === 'LOGIN' ? 'Login' : authMode === 'REGISTER' ? 'Sign Up' : 'Reset Password'}</h2>
                 <button onClick={() => setShowAuthModal(false)} className="text-gray-400"><X size={24}/></button>
               </div>
               <div className="space-y-4">
                 {authMode === 'REGISTER' && (
                   <input type="text" placeholder="Full Name" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={name} onChange={e => setName(e.target.value)} />
                 )}
                 <input type="email" placeholder="Email Address" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={email} onChange={e => setEmail(e.target.value)} />
                 {authMode !== 'RESET' && (
                   <input type="password" placeholder="Password" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={password} onChange={e => setPassword(e.target.value)} />
                 )}
                 <button onClick={handleAuth} className="w-full bg-swiggy-orange text-white py-4 rounded-xl font-bold shadow-lg shadow-swiggy-orange/20 mt-4 transition-transform active:scale-95">
                    {authMode === 'LOGIN' ? 'Enter Swiggy' : authMode === 'REGISTER' ? 'Create Account' : 'Send Link'}
                 </button>
                 <div className="text-center pt-4">
                    {authMode === 'LOGIN' ? (
                      <div className="text-sm space-y-2">
                        <button onClick={() => setAuthMode('REGISTER')} className="text-swiggy-orange font-bold">New to Swiggy? Join now</button>
                        <br/>
                        <button onClick={() => setAuthMode('RESET')} className="text-gray-400 text-xs">Forgot password?</button>
                      </div>
                    ) : (
                      <button onClick={() => setAuthMode('LOGIN')} className="text-swiggy-orange font-bold text-sm">Back to Login</button>
                    )}
                 </div>
               </div>
               <div className="mt-8 p-4 bg-blue-50 rounded-2xl flex gap-3 text-xs text-blue-600 font-medium">
                  <AlertCircle size={16} className="shrink-0" />
                  <p>Hint: For Merchant access, use 'partner' in the email during registration.</p>
               </div>
            </div>
          </div>
        )}

        {/* Selected Restaurant Modal - Same as before but linked to placeOrder */}
        {selectedRestaurant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedRestaurant(null)} />
            <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
              <button className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full hover:bg-white" onClick={() => setSelectedRestaurant(null)}><X size={20}/></button>
              <div className="h-48 shrink-0 relative bg-gray-200">
                <img src={selectedRestaurant.image} className="w-full h-full object-cover opacity-80" />
                <div className="absolute bottom-6 left-8"><h2 className="text-4xl font-black text-gray-900 drop-shadow-sm">{selectedRestaurant.name}</h2></div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-4">
                {selectedRestaurant.menu.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                    <div>
                      <h4 className="font-bold text-gray-800">{item.name}</h4>
                      <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                      <p className="text-sm font-bold text-swiggy-orange mt-1">₹{item.price}</p>
                    </div>
                    <button onClick={() => addToCart(item, selectedRestaurant.id)} className="px-4 py-2 border border-gray-200 rounded-xl text-green-600 font-bold bg-white shadow-sm hover:shadow-md transition-all">ADD</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Floating AI Button */}
        <button onClick={() => setIsAssistantOpen(true)} className="fixed bottom-6 right-6 z-40 bg-swiggy-orange text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"><MessageCircle size={28}/></button>
      </main>

      {/* Assistant & Cart Sidebar */}
      {isAssistantOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full md:w-[420px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
           <header className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div><h2 className="font-black text-xl">Swiggy AI</h2><div className="flex items-center gap-1.5"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"/><span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Connected to MCP</span></div></div>
              <button onClick={() => setIsAssistantOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
           </header>
           
           <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
              {chatHistory.map((chat, i) => (
                <div key={i} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm shadow-sm ${chat.role === 'user' ? 'bg-swiggy-orange text-white rounded-tr-none' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'}`}>{chat.content}</div>
                </div>
              ))}
              {isTyping && <div className="text-xs text-gray-400 font-bold animate-pulse">Assistant is thinking...</div>}
              <div ref={chatEndRef} />
           </div>

           {cart.length > 0 && (
             <div className="p-6 border-t border-gray-100 bg-white">
                <div className="flex justify-between items-center mb-4">
                  <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Cart Total</div>
                  <div className="text-xl font-black">₹{cartTotal}</div>
                </div>
                <button onClick={placeOrder} className="w-full bg-swiggy-orange text-white py-4 rounded-2xl font-bold shadow-lg shadow-swiggy-orange/20 flex items-center justify-center gap-2">Checkout Order <ChevronRight size={18}/></button>
             </div>
           )}

           <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
              <input 
                type="text" placeholder="Ask AI to find food or manage menu..." 
                className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-swiggy-orange outline-none"
                value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAssistantSend()}
              />
              <button onClick={handleAssistantSend} className="bg-swiggy-orange text-white p-3 rounded-xl"><ChevronRight size={20}/></button>
           </div>
        </div>
      )}
    </div>
  );
};

const MerchantView: React.FC<{ user: User, restaurants: Restaurant[], onUpdate: () => void }> = ({ user, restaurants, onUpdate }) => {
  const [selectedRes, setSelectedRes] = useState<Restaurant | null>(restaurants[0]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: 0, category: 'Main', description: '', isVeg: true });

  const handleAddItem = async () => {
    if (!selectedRes) return;
    await swiggyService.addMenuItem(selectedRes.id, { ...newItem, rating: 4.5, image: 'https://picsum.photos/seed/newfood/100/100' });
    setShowAddForm(false);
    onUpdate();
  };

  const handleDelete = async (itemId: string) => {
    if (!selectedRes) return;
    await swiggyService.deleteMenuItem(selectedRes.id, itemId);
    onUpdate();
  };

  return (
    <div className="max-w-5xl">
       <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-black text-gray-800">Merchant Center</h1>
            <p className="text-gray-400 font-medium mt-1">Manage your store and menu in real-time.</p>
          </div>
          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-green-100 hover:scale-105 transition-transform"
          >
            <Plus size={20}/> Add New Dish
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
             <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">Your Outlets</div>
             {restaurants.map(r => (
               <button 
                key={r.id} 
                onClick={() => setSelectedRes(r)}
                className={`w-full text-left p-4 rounded-2xl font-bold text-sm border-2 transition-all ${selectedRes?.id === r.id ? 'border-swiggy-orange bg-orange-50 text-swiggy-orange' : 'border-transparent bg-white text-gray-400 hover:bg-gray-50'}`}
               >
                 {r.name}
               </button>
             ))}
          </div>
          
          <div className="md:col-span-3">
             <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center"><Store className="text-swiggy-orange" size={24}/></div>
                   <div>
                     <h2 className="text-2xl font-black text-gray-800">{selectedRes?.name}</h2>
                     <p className="text-sm text-gray-400 font-medium">{selectedRes?.cuisine.join(', ')}</p>
                   </div>
                </div>

                <div className="space-y-4">
                   {selectedRes?.menu.map(item => (
                     <div key={item.id} className="flex items-center justify-between p-4 border border-gray-50 bg-gray-50/30 rounded-2xl">
                        <div className="flex items-center gap-4">
                           <div className={`w-3 h-3 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                           <div>
                              <div className="font-bold text-gray-800">{item.name}</div>
                              <div className="text-xs text-gray-400">{item.category} • ₹{item.price}</div>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           <button className="p-2 text-gray-400 hover:text-swiggy-orange"><Settings size={18}/></button>
                           <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={18}/></button>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
       </div>

       {showAddForm && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-black">Add Menu Item</h3>
                 <button onClick={() => setShowAddForm(false)} className="text-gray-400"><X size={20}/></button>
               </div>
               <div className="space-y-4">
                  <input placeholder="Dish Name" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                  <input type="number" placeholder="Price" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={newItem.price} onChange={e => setNewItem({...newItem, price: parseInt(e.target.value)})} />
                  <select className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                     <option>Main</option>
                     <option>Starters</option>
                     <option>Desserts</option>
                     <option>Beverages</option>
                  </select>
                  <textarea placeholder="Description" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-swiggy-orange h-24" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={newItem.isVeg} onChange={e => setNewItem({...newItem, isVeg: e.target.checked})} className="accent-green-600" />
                    <span className="text-sm font-bold text-gray-600">Pure Veg?</span>
                  </label>
                  <button onClick={handleAddItem} className="w-full bg-swiggy-orange text-white py-4 rounded-xl font-bold shadow-lg mt-4">Save to Menu</button>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default App;
