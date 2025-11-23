import React, { useEffect, useState } from "react";
import {
   ErrorIcon,
   InfoIcon,
   SuccessIcon,
   WarningIcon,
} from "../../icons/Toasts.icon";
type Status = "success" | "error" | "info" | "warning";
interface IToastProps {
   type?: Status;
   title: string;
   message: string;
   duration?: number;
   onClose?: () => void;
}
const Toasts: React.FC<IToastProps> = ({
   type = "success",
   title,
   message,
   duration = 4000,
   onClose,
}) => {
   const [progress, setProgress] = useState(100);
   const toastMessages = {
      success: {
         background: "#dcfce7",
         color: "#16a34a",
         icon: <SuccessIcon className="w-5 h-5" />,
      },
      error: {
         background: "#fee2e2",
         color: "#dc2626",
         icon: <ErrorIcon className="w-5 h-5" />,
      },
      warning: {
         background: "#fef3c7",
         color: "#d97706",
         icon: <WarningIcon className="w-5 h-5" />,
      },
      info: {
         background: "#dbeafe",
         color: "#2563eb",
         icon: <InfoIcon className="w-5 h-5" />,
      },
   };
   useEffect(() => {
      const interval = 20;
      const step = (interval / duration) * 100;
      const timer = setInterval(() => {
         setProgress((prev) => {
            if (prev <= 0) {
               clearInterval(timer);
               if (onClose && typeof onClose === "function") onClose();
               return 0;
            }
            return prev - step;
         });
      }, interval);
      return () => clearInterval(timer);
   }, [duration, onClose]);
   return (
      <div className="p-4 w-full rounded-[16px] shadow-[0_10px_40px_rgba(0,0,0,0.15)] max-w-[400px] top-20 right-7 z-100 bg-white fixed overflow-hidden">
         <div className="flex items-center gap-3 ">
            <div
               style={{
                  color: toastMessages[type].color,
                  backgroundColor: toastMessages[type].background,
               }}
               className="p-2 rounded-full"
            >
               {toastMessages[type].icon}
            </div>
            <div>
               <h1 className="font-medium">{title}</h1>
               <p className="text-[13px] mt-1 text-gray-500">{message}</p>
            </div>
         </div>
         <button
            onClick={onClose}
            className="w-7 h-7 text-gray-600 text-xl absolute top-0 right-0 cursor-pointer"
         >
            &times;
         </button>
         <div
            style={{
               backgroundColor: toastMessages[type].color,
               width: `${progress}%`,
               transition: "width 0.05s linear",
            }}
            className="h-1 absolute bottom-0 left-0"
         ></div>
      </div>
   );
};

export default Toasts;
