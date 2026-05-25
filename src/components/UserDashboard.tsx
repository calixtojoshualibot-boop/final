import { useState, useEffect } from 'react';
import { Cap, Order } from '../types/Cap';
import { api } from '../services/api';
import TeamLogo from './TeamLogos';
import { ShoppingCart, Trash2, CreditCard, X, Package } from 'lucide-react';

interface Props {
  onLogout: () => void;
  onBackToShowcase: () => void;
}

export default function UserDashboard({ onLogout, onBackToShowcase }: Props) {
  const user = api.getUser();
  const [caps, setCaps] = useState<Cap[]>([]);
  const [cart, setCart] = useState<{cap: Cap, qty: number}[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<'browse' | 'cart' | 'orders'>('browse');
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'cash'>('cash');
  const [deliveryType, setDeliveryType] = useState<'cod' | 'pickup'>('pickup');
  const [isOrdering, setIsOrdering] = useState(false);

  useEffect(() => {
    api.getAll().then(setCaps);
    api.getOrders().then(list => {
      setOrders(list.filter(o => o.userId === user?.id));
    });
  }, [user?.id]);

  const addToCart = (cap: Cap) => {
    setCart(prev => {
      const existing = prev.find(item => item.cap.id === cap.id);
      if (existing) {
        return prev.map(item => item.cap.id === cap.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { cap, qty: 1 }];
    });
    setTab('cart');
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.cap.id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.cap.price * item.qty), 0);

  const placeOrder = async () => {
    if (!user || cart.length === 0) return;
    setIsOrdering(true);
    const orderData: Omit<Order, 'id' | 'date'> = {
      userId: user.id,
      userName: user.name,
      items: cart.map(i => ({ ...i.cap, quantity: i.qty })),
      total: cartTotal,
      status: 'pending',
      paymentMethod,
      deliveryType,
    };
    await api.createOrder(orderData);
    setCart([]);
    setTab('orders');
    setIsOrdering(false);
    // refresh orders
    api.getOrders().then(list => setOrders(list.filter(o => o.userId === user.id)));
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={onBackToShowcase} className="font-black text-red-600 uppercase tracking-tighter italic">NBA Vault</button>
            <div className="flex gap-4">
              <button onClick={() => setTab('browse')} className={`text-sm font-bold uppercase ${tab === 'browse' ? 'text-red-600' : 'text-slate-400'}`}>Browse</button>
              <button onClick={() => setTab('orders')} className={`text-sm font-bold uppercase ${tab === 'orders' ? 'text-red-600' : 'text-slate-400'}`}>My Orders</button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setTab('cart')} className="relative p-2 text-slate-600 hover:text-red-600 transition-colors">
              <ShoppingCart size={20} />
              {cart.length > 0 && <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">{cart.length}</span>}
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2" />
            <span className="text-sm font-bold text-slate-800">{user?.name}</span>
            <button onClick={onLogout} className="text-xs font-black text-red-500 uppercase border border-red-500/20 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">Logout</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {tab === 'browse' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black uppercase text-slate-800">Available Vault Pieces</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {caps.map(cap => (
                <div key={cap.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden group shadow-sm hover:shadow-md transition-all">
                  <div className="aspect-square bg-stone-100 flex items-center justify-center overflow-hidden">
                    <TeamLogo image={cap.image} size={200} />
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-800 leading-tight">{cap.name}</h3>
                      <p className="text-xs text-slate-400 uppercase font-black mt-1">{cap.team} • {cap.year}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-red-600">₱{cap.price.toLocaleString()}</span>
                      <button onClick={() => addToCart(cap)} className="bg-slate-900 text-white text-[10px] font-black uppercase px-3 py-2 rounded-lg hover:bg-red-600 transition-colors">Add to Cart</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'cart' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-2xl font-black uppercase text-slate-800">Your Shopping Cart</h1>
            {cart.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center">
                <ShoppingCart size={48} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 font-bold uppercase">Your cart is empty</p>
                <button onClick={() => setTab('browse')} className="mt-4 text-red-600 font-black uppercase text-sm">Start Browsing</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  {cart.map(item => (
                    <div key={item.cap.id} className="bg-white rounded-xl border border-stone-200 p-4 flex items-center gap-4">
                      <TeamLogo image={item.cap.image} size={64} />
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800">{item.cap.name}</h4>
                        <p className="text-xs text-red-600 font-black">₱{item.cap.price.toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-500">x{item.qty}</span>
                        <button onClick={() => removeFromCart(item.cap.id)} className="p-2 text-slate-300 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm h-fit space-y-6">
                  <h3 className="font-black uppercase text-slate-800 border-b border-stone-100 pb-3">Checkout Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => setPaymentMethod('gcash')} className={`py-2 text-xs font-bold uppercase rounded-lg border-2 transition-all ${paymentMethod === 'gcash' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-100 text-slate-400'}`}>GCash</button>
                        <button onClick={() => setPaymentMethod('cash')} className={`py-2 text-xs font-bold uppercase rounded-lg border-2 transition-all ${paymentMethod === 'cash' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-100 text-slate-400'}`}>Cash</button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Delivery / Claim</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => setDeliveryType('cod')} className={`py-2 text-xs font-bold uppercase rounded-lg border-2 transition-all ${deliveryType === 'cod' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-100 text-slate-400'}`}>COD</button>
                        <button onClick={() => setDeliveryType('pickup')} className={`py-2 text-xs font-bold uppercase rounded-lg border-2 transition-all ${deliveryType === 'pickup' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-100 text-slate-400'}`}>Pickup</button>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-stone-100">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-bold text-slate-500">Total Amount</span>
                      <span className="text-xl font-black text-red-600">₱{cartTotal.toLocaleString()}</span>
                    </div>
                    <button onClick={placeOrder} disabled={isOrdering} className="w-full py-4 bg-red-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-900/20 disabled:opacity-50">
                      {isOrdering ? 'Processing...' : 'Place Order Now'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-black uppercase text-slate-800">Order History</h1>
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center text-slate-400 font-bold uppercase">No orders yet</div>
              ) : (
                orders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-stone-100 bg-stone-50/50 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase">Order ID</span>
                        <p className="text-sm font-bold text-slate-800">#{order.id}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase text-white ${
                          order.status === 'pending' ? 'bg-orange-500' :
                          order.status === 'processing' ? 'bg-blue-500' :
                          order.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-500'
                        }`}>{order.status}</span>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">{order.date}</p>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-700">{item.name} <span className="text-slate-400 text-xs font-normal">x{item.quantity}</span></span>
                            <span className="text-sm font-black text-slate-900">₱{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 pt-4 border-t border-stone-100 flex justify-between items-center">
                        <div className="flex gap-4">
                           <span className="text-[10px] font-black uppercase text-slate-400">Payment: {order.paymentMethod}</span>
                           <span className="text-[10px] font-black uppercase text-slate-400">Delivery: {order.deliveryType}</span>
                        </div>
                        <span className="text-lg font-black text-red-600">₱{order.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
