import axios from "axios";
import {
       createContext,
       useContext,
       useEffect,
       useState,
       type ReactNode,
       type Dispatch,
       type SetStateAction,
} from "react";

// Context interface
interface CustomerContextType {
       verifyCustomer: () => Promise<void>;
       sessionActive: boolean;
       customerDetails: any;
       loading: boolean;
       cart: any[];
       setCart: Dispatch<SetStateAction<any[]>>;
       totalCartItems: number;
       increaseQty: (item: any) => void;
       decreaseQty: (id: string) => void;
       allOrders: any[];
       setAllOrders: Dispatch<SetStateAction<any[]>>;
}

// Provider props
interface CustomerProviderProps {
       children: ReactNode;
}

// Create context with proper type
const CustomerContext = createContext<CustomerContextType | null>(null);

export function CustomerProvider({ children }: CustomerProviderProps) {
       const [loading, setLoading] = useState(true);
       const [customerDetails, setCustomerDetails] = useState<any>();
       const [cart, setCart] = useState<any[]>([]);
       const [sessionActive, setSessionActive] = useState(true);
       const [allOrders, setAllOrders] = useState<any[]>([]);

       const verifyCustomer = async () => {
              try {
                     setLoading(true);
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/customer/fetchCustomerData/verifyCustomer`,
                            {
                                   withCredentials: true,
                            }
                     );
                     if (data.success) {
                            setCustomerDetails(data.response); // customer and table details
                     } else {
                            setSessionActive(data.isSessionActive);
                     }
              } catch (error) {
                     console.log(error);
              } finally {
                     setLoading(false);
              }
       };

       const increaseQty = (item: any) => {
              setCart((prev) => {
                     const exists = prev.some(
                            (cartItem) => cartItem._id === item._id
                     );

                     if (exists) {
                            return prev.map((cartItem) =>
                                   cartItem._id === item._id
                                          ? {
                                                 ...cartItem,
                                                 quantity: cartItem.quantity + 1,
                                          }
                                          : cartItem
                            );
                     }
                     return [
                            ...prev,
                            {
                                   ...item,
                                   quantity: 1,
                            },
                     ];
              });
       };
       const decreaseQty = (id: string) => {
              setCart((prev) =>
                     prev.map((cartItem) =>
                            cartItem._id === id
                                   ? {
                                          ...cartItem,
                                          quantity: cartItem.quantity - 1,
                                   }
                                   : cartItem
                     )
                            .filter((cartItem) => cartItem.quantity > 0)); // used for remove to cart if qty is zero
       };
       const totalCartItems = cart.reduce(
              (total, item) => total + item.quantity,
              0
       );
       useEffect(() => {
              verifyCustomer();
       }, []);

       return (
              <CustomerContext.Provider
                     value={{
                            verifyCustomer, sessionActive,
                            customerDetails,
                            loading,
                            cart, setCart,
                            totalCartItems, increaseQty, decreaseQty,
                            allOrders, setAllOrders,
                     }}
              >
                     {children}
              </CustomerContext.Provider>
       );
}

// Custom hook
export const useCustomerAuth = (): CustomerContextType => {
       const context = useContext(CustomerContext);

       if (!context) {
              throw new Error(
                     "useCustomerAuth must be used inside CustomerProvider"
              );
       }

       return context;
};
