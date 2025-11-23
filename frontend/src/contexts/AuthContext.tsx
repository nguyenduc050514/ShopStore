// src/contexts/AuthContext.tsx
import {
   createContext,
   useContext,
   useEffect,
   useState,
   type ReactNode,
} from "react";
import { UserService } from "../services/user.service";

interface IUser {
   username: string;
   avatar?: string;
   id?: string;
   role?: string;
}

interface IAuthContextType {
   user: IUser | null;
   token: string | null;
   isLoading: boolean; // Thêm cái này
   setUser: (user: IUser) => void;
   setToken: (token: string | null) => void;
   logout: () => void;
}

const AuthContext = createContext<IAuthContextType>({
   user: null,
   token: null,
   isLoading: true, // Thêm cái này
   setUser: () => {},
   setToken: () => {},
   logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
   children,
}) => {
   const [user, setUser] = useState<IUser | null>(null);
   const [token, setToken] = useState<string | null>(null);
   const [isLoading, setIsLoading] = useState<boolean>(true); // Thêm cái này

   const logout = () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("cart");
      setToken(null);
      setUser(null);
   };

   const fetchAuthMe = async (authToken: string): Promise<void> => {
      try {
         const fetchedUser = await UserService.getAUthMe({
            method: "GET",
            credentials: "include",
            headers: {
               Authorization: `Bearer ${authToken}`,
            },
         });
         setUser(fetchedUser);
      } catch (error) {
         console.error("❌ Fetch auth me failed:", error);
         logout();
      } finally {
         setIsLoading(false); 
      }
   };

   useEffect(() => {
      const storedToken = localStorage.getItem("authToken");
      if (storedToken) {
         setToken(storedToken);
         fetchAuthMe(storedToken);
      } else {
         setIsLoading(false); // Không có token thì loading xong luôn
      }
   }, []);

   return (
      <AuthContext.Provider
         value={{
            user,
            token,
            isLoading, // Export cái này
            setUser,
            setToken,
            logout,
         }}
      >
         {children}
      </AuthContext.Provider>
   );
};
