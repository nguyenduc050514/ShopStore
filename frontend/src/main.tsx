import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import { CartProvider } from "./contexts/CartContext";

createRoot(document.getElementById("root")!).render(
   <StrictMode>
      <ToastProvider>
         <CartProvider>
            <AuthProvider>
               <App />
            </AuthProvider>
         </CartProvider>
      </ToastProvider>
   </StrictMode>
);
