import {
       createContext,
       useContext,
       useEffect,
       useState,
       type ReactNode,
} from "react";
import axios from "axios";

// Context interface
interface AuthContextType {
       authUser: any;
       loading: boolean;
       checkAuth: () => Promise<void>;
       isAuthenticated: boolean;
}

// Provider props interface
interface AuthProviderProps {
       children: ReactNode;
}

// Create context
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
       const [authUser, setAuthUser] = useState<any>(null);
       const [loading, setLoading] = useState(true);

       const checkAuth = async () => {
              try {
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/auth`,
                            {
                                   withCredentials: true,
                            }
                     );

                     setAuthUser(data.response);
              } catch (err) {
                     setAuthUser(null);
              } finally {
                     setLoading(false);
              }
       };

       useEffect(() => {
              checkAuth();
       }, []);

       return (
              <AuthContext.Provider
                     value={{
                            authUser,
                            loading,
                            checkAuth,
                            isAuthenticated: !!authUser,       // double NOT (!!) operator to convert any value into a boolean
                     }}
              >
                     {children}
              </AuthContext.Provider>
       );
}

// Custom hook
export const useAuth = () => {
       const context = useContext(AuthContext);

       if (!context) {
              throw new Error("useAuth must be used inside AuthProvider");
       }

       return context;
};