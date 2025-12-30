import React, {
  useState,
  useEffect,
  useCallback,
  createContext,
  useContext,
} from "react";
import { Check, X, Heart, ShoppingBag, AlertCircle, Info } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

type ToastType = "success" | "error" | "info" | "wishlist" | "cart";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTEXT
// ═══════════════════════════════════════════════════════════════════════════════

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    // Return a no-op during HMR or when outside provider
    // This prevents crashes during hot module replacement
    console.warn("useToast called outside of ToastProvider - returning no-op");
    return {
      toasts: [],
      addToast: () => {},
      removeToast: () => {},
    } as ToastContextType;
  }
  return context;
};

// ═══════════════════════════════════════════════════════════════════════════════
// PROVIDER
// ═══════════════════════════════════════════════════════════════════════════════

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// TOAST ITEM
// ═══════════════════════════════════════════════════════════════════════════════

interface ToastItemProps {
  toast: Toast;
  onRemove: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setIsVisible(true));

    // Auto remove
    const duration = toast.duration ?? 4000;
    const timer = setTimeout(() => {
      setIsLeaving(true);
      setTimeout(onRemove, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.duration, onRemove]);

  const handleDismiss = () => {
    setIsLeaving(true);
    setTimeout(onRemove, 300);
  };

  const getIcon = () => {
    switch (toast.type) {
      case "success":
        return <Check size={18} className="text-green-500" />;
      case "error":
        return <AlertCircle size={18} className="text-red-500" />;
      case "wishlist":
        return (
          <Heart size={18} className="text-pink-500" fill="currentColor" />
        );
      case "cart":
        return <ShoppingBag size={18} className="text-amber-500" />;
      default:
        return <Info size={18} className="text-blue-500" />;
    }
  };

  return (
    <div
      className={`
        relative flex items-start gap-3 p-4 rounded-2xl
        bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl
        border border-stone-200/80 dark:border-stone-700/50
        shadow-lg shadow-stone-200/50 dark:shadow-black/40
        transition-all duration-300 ease-out
        ${
          isVisible && !isLeaving
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-4"
        }
      `}
    >
      {/* Icon */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${
          toast.type === "success"
            ? "bg-green-100 dark:bg-green-900/30"
            : toast.type === "error"
            ? "bg-red-100 dark:bg-red-900/30"
            : toast.type === "wishlist"
            ? "bg-pink-100 dark:bg-pink-900/30"
            : toast.type === "cart"
            ? "bg-amber-100 dark:bg-amber-900/30"
            : "bg-blue-100 dark:bg-blue-900/30"
        }`}
      >
        {getIcon()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-1">
        <p className="font-medium text-sm text-stone-900 dark:text-stone-100">
          {toast.title}
        </p>
        {toast.description && (
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
            {toast.description}
          </p>
        )}
        {toast.action && (
          <button
            onClick={() => {
              toast.action?.onClick();
              handleDismiss();
            }}
            className="mt-2 text-[10px] uppercase tracking-wider font-medium text-stone-900 dark:text-stone-100 underline underline-offset-2 hover:no-underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>

      {/* Dismiss Button */}
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors opacity-50 hover:opacity-100"
      >
        <X size={12} />
      </button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// TOAST CONTAINER
// ═══════════════════════════════════════════════════════════════════════════════

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  removeToast,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-[320px] w-full pointer-events-none">
      {toasts.slice(-3).map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
        </div>
      ))}
    </div>
  );
};

export default ToastProvider;
