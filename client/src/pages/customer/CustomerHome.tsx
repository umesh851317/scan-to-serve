import { lazy, Suspense, useEffect, useState } from "react";
import axios from "axios";

import CustomerHeader from "../../components/customer/CustomerHome/CustomerHeader";
import { useCustomerAuth } from "../../context/CustomerContext";
import { usePopup } from "../../context/Popup";
import socket from "../../socket/socket";
import PageLoader from "../../Ui/Loader/PageLoader";

// Lazy loaded components
const CustomerMenu = lazy(() => import("../../components/customer/CustomerHome/CustomerMenu"));
const Cart = lazy(() => import("../../components/customer/Cart/Cart"));
const Order = lazy(() => import("../../components/customer/Order/Order"));
const CustomerPopUp = lazy(() => import("../../components/popUpMsg/customerPopUp"));
const NavigationPopUp = lazy(() => import("../../Ui/Customer/NavigationPopUp"));
const CustomerBill = lazy(() => import("../../components/customer/payment/Customerbill"));

const CustomerHome = () => {
       const { showPopUp } = usePopup();
       const { customerDetails, cart, setAllOrders } = useCustomerAuth();
       const { setPopup, setShowPopUp } = usePopup();
       const [menu, setMenu] = useState<any>([])
       const [customerCompo, setCustomerCompo] = useState("menu")
       const [activeCategory, setActiveCategory] = useState("All");
       const [isOpenNavigation, setIsOpenNavigation] = useState(false);
       const [loading, setLoading] = useState(false)
       const GetAllSessionOrders = async () => {
              try {
                     const { data } = await axios.get(`${import.meta.env.VITE_API}/customer/Order/${customerDetails.sessionId}`, {
                            withCredentials: true,
                     })
                     setAllOrders(data.orders)
              } catch (error) {
                     console.log(error);
              }
       }
       const getMenu = async () => {
              try {
                     setLoading(true)
                     const { data } = await axios.get(`${import.meta.env.VITE_API}/customer/fetchCustomerData/`, {
                            withCredentials: true,
                     })
                     setMenu(data.menuItemes)
              } catch (error) {
                     console.log(error);
              } finally {
                     setLoading(false)
              }
       }
       const handleEndSession = async () => {
              try {
                     const { data } = await axios.post(
                            `${import.meta.env.VITE_API}/customer/fetchCustomerData/endSession`, {},
                            { withCredentials: true }
                     );
                     if (data.success) {
                            setPopup({
                                   msg: data.message,
                                   bgColor: data.success ? ("bg-green-500") : ("bg-red-500")
                            })
                            setShowPopUp(true)
                     } else {
                            setPopup({
                                   msg: data.message,
                                   bgColor: data.success ? ("bg-green-500") : ("bg-red-500")
                            })
                            setShowPopUp(true)
                     }
              } catch (error: any) {
                     console.log("error:", error)
                     if (error.response) {
                            setPopup({
                                   msg: error.response.data.message,
                                   bgColor: "bg-red-500"
                            })
                     }
                     setShowPopUp(true)
              } finally {
                     setIsOpenNavigation(false)
                     setTimeout(() => {
                            setPopup({
                                   msg: "",
                                   bgColor: ""
                            })
                            setShowPopUp(false)
                     }, 2500)
                     setLoading(false)
              }

       };
       useEffect(() => {
              getMenu();
              GetAllSessionOrders();
       }, [])
       const categories = ["All", ...new Set(menu.map((item: any) => item.category))];
       const filteredFoods =
              activeCategory === "All"
                     ? menu
                     : menu.filter((food: any) => food.category === activeCategory);
       useEffect(() => {
              const sessionId = customerDetails.sessionId
              if (!sessionId) return;

              const handleSessionEnded = (data: any) => {
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-yellow-500"
                     })
                     setShowPopUp(true)
              };
              const updateOrderStatus = (data: any) => {
                     setAllOrders((prevOrders: any) =>
                            prevOrders.map((order: any) =>
                                   order._id === data.orderId
                                          ? { ...order, status: data.orderStatus }
                                          : order
                            )
                     );
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-yellow-500"
                     })
                     setShowPopUp(true)
              }
              const handleAceptCash = (data: any) => {
                     setAllOrders((previousOrder: any[]) =>
                            previousOrder.map((order: any) =>
                                   data.orderIds.includes(order._id)
                                          ? {
                                                 ...order,
                                                 paymentStatus: "PAID"
                                          }
                                          : order
                            )
                     );
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500"
                     })
                     setShowPopUp(true)
              }
              const requestForServedOrder = (data: any) => {
                     setAllOrders((prevOrders: any) =>
                            prevOrders.map((order: any) =>
                                   order._id === data.orderId
                                          ? {
                                                 ...order,
                                                 status: data.orderStatus,
                                                 customerReceived: data.customerReceived
                                          }
                                          : order
                            )
                     );
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-yellow-500",
                     });
                     setShowPopUp(true);
              };

              const joinSession = () => {
                     socket.emit("join-session", String(sessionId));
              };
              if (socket.connected) {
                     joinSession();
              } else {
                     socket.connect();
              }
              socket.on("connect", joinSession);
              socket.on("session-endByAdmin", handleSessionEnded);
              socket.on("update-OrderStatus", updateOrderStatus);
              socket.on("cash-Accepted", handleAceptCash);
              socket.on("marked-autoServed-Order", requestForServedOrder);
              return () => {
                     socket.off("connect", joinSession);
                     socket.off("session-endByAdmin", handleSessionEnded);
                     socket.off("update-OrderStatus", updateOrderStatus);
                     socket.off("cash-Accepted", handleAceptCash);
                     socket.off("marked-autoServed-Order", requestForServedOrder);
              };
       }, [customerDetails?.sessionId]);
       return (
              <main className="min-h-full w-full">
                     {/* Header */}
                     <header className="fixed top-0 left-0 z-50 w-full h-[8.9%]">
                            <CustomerHeader headerProps={{ setIsOpenNavigation }} />
                     </header>

                     <section className="absolute h-fit w-full top-[8.9%]">
                            <Suspense fallback={<PageLoader />}>
                                   {customerCompo === "menu" && (
                                          <CustomerMenu
                                                 menuProps={{
                                                        menu,
                                                        cart,
                                                        setCustomerCompo,
                                                        categories,
                                                        activeCategory,
                                                        setActiveCategory,
                                                        filteredFoods,
                                                        loading,
                                                 }}
                                          />
                                   )}

                                   {customerCompo === "cart" && <Cart cartProps={{ setCustomerCompo }} />}

                                   {customerCompo === "order" && <Order />}

                                   {customerCompo === "payment" &&
                                          <CustomerBill CustomerBillProps={{ setCustomerCompo, }} />
                                   }
                            </Suspense>
                     </section>

                     <Suspense fallback={null}>
                            {showPopUp && <CustomerPopUp />}

                            {isOpenNavigation && (
                                   <NavigationPopUp
                                          navigationProps={{
                                                 isOpenNavigation,
                                                 setIsOpenNavigation,
                                                 setCustomerCompo,
                                                 onEndSession: handleEndSession,
                                          }}
                                   />
                            )}
                     </Suspense>
              </main>
       );
}

export default CustomerHome