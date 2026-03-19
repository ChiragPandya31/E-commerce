import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const NotificationContext = createContext();

const CONFIG = {
  success: {
    icon: CheckCircle,
    iconClass: "text-green-600",
    containerClass: "border-l-4 border-green-500 bg-green-50 text-green-800",
  },
  error: {
    icon: XCircle,
    iconClass: "text-red-600",
    containerClass: "border-l-4 border-red-500 bg-red-50 text-red-800",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-600",
    containerClass: "border-l-4 border-amber-400 bg-amber-50 text-amber-800",
  },
  info: {
    icon: Info,
    iconClass: "text-blue-600",
    containerClass: "border-l-4 border-blue-500 bg-blue-50 text-blue-800",
  },
};

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const notify = useCallback((type, message) => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  }, []);

  const remove = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}

      {/* TOAST STACK */}
      <div className="fixed top-20 right-4 z-[9999] space-y-2.5 w-80 pointer-events-none">
        {notifications.map((n) => {
          const {
            icon: Icon,
            iconClass,
            containerClass,
          } = CONFIG[n.type] || CONFIG.info;
          return (
            <div
              key={n.id}
              className={`flex items-start gap-3 w-full p-4 rounded-xl shadow-lg pointer-events-auto animate-slide-in ${containerClass}`}
            >
              <Icon size={18} className={`${iconClass} shrink-0 mt-0.5`} />
              <p className="flex-1 text-sm font-semibold leading-snug">
                {n.message}
              </p>
              <button
                onClick={() => remove(n.id)}
                className="opacity-50 hover:opacity-100 transition shrink-0 mt-0.5"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);
