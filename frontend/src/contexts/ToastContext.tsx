import React, { createContext, useContext, useState, useCallback } from "react";
import Toasts from "../components/common/Toast";
type Status = "success" | "error" | "info" | "warning";
interface ToastOptions {
   type?: Status;
   title: string;
   message: string;
   duration?: number;
}
interface ToastContextType {
   showToast: (options: ToastOptions) => void;
}
const ToastContext = createContext<ToastContextType | undefined>(undefined);
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
   children,
}) => {
   const [toast, setToast] = useState<ToastOptions | null>(null);
   const showToast = useCallback((options: ToastOptions) => {
      setToast(options);
   }, []);
   const handleClose = () => {
      setToast(null);
   };
   return (
      <ToastContext.Provider value={{ showToast }}>
         {children}
         {toast && (
            <Toasts
               type={toast.type}
               title={toast.title}
               message={toast.message}
               duration={toast.duration}
               onClose={handleClose}
            />
         )}
      </ToastContext.Provider>
   );
};
export const useToast = () => {
   const context = useContext(ToastContext);
   if (!context) {
      throw new Error("useToast must be used within ToastProvider");
   }
   return context;
};
