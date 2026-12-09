import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Clock3 } from 'lucide-react';
import api from '../services/api.js';
import { useToast } from '../components/Toast.jsx';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const toast = useToast();
  useEffect(() => { api.get('/notifications').then(({ data }) => setItems(data.notifications)).catch((error) => toast(error.message, 'error')); }, [toast]);
  async function markRead(id) {
    try { await api.patch(`/notifications/${id}/read`); setItems((all) => all.map((item) => item._id === id ? { ...item, read: true } : item)); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">A LITTLE SOMETHING TO KNOW</span><h1>Notifications</h1><p>Updates from the people and materials in your loop.</p></div><span className="history-badge"><Bell size={14} /> {items.filter((item) => !item.read).length} unread</span></div><div className="notification-list">{items.length ? items.map((item) => <article key={item._id} className={`notification-item ${item.read ? '' : 'unread'}`}><span className="notification-icon"><Bell size={17} /></span><div><h3>{item.title}</h3><p>{item.message}</p><small><Clock3 size={13} /> {new Date(item.createdAt).toLocaleString()}</small></div>{!item.read && <button className="mark-read" onClick={() => markRead(item._id)}><Check size={15} /> Mark read</button>}</article>) : <div className="market-empty"><span><CheckCheck size={22} /></span><h3>You're all caught up.</h3><p>When something happens, you'll find the update here.</p></div>}</div></div>;
}
