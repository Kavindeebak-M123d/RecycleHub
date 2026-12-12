import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';

const ToastContext = createContext(() => {});
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3600);
  }, []);
  return <ToastContext.Provider value={showToast}>{children}{toast && <div className={`toast ${toast.type}`} role="status">{toast.type === 'error' ? <XCircle size={19} /> : <CheckCircle2 size={19} />}<span>{toast.message}</span><button aria-label="Dismiss" onClick={() => setToast(null)}><X size={16} /></button></div>}</ToastContext.Provider>;
}
export const useToast = () => useContext(ToastContext);
