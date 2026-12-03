import { lazy, Suspense, useEffect, useState } from "react";
import axios from "axios";
import { usePopup } from "../context/Popup";
import PopUpMsg from "../components/popUpMsg/PopUpMsg";
import Headers from "../components/shared/headers";
import Footer from "../components/shared/footer";

const Profile = lazy(() => import("../components/admin/profile"));
const Table = lazy(() => import("../components/admin/table"));
const Menu = lazy(() => import("../components/admin/menu"));
const PaymentANDorders = lazy(() => import("../components/admin/Payment&Orders"));
import PageLoader from "../Ui/Loader/PageLoader";
import socket from "../socket/socket";

const Admin = () => {
       const { showPopUp, setPopup, setShowPopUp } = usePopup();
       const [adminCompo, setAdminCompo] = useState<any>("Profile");
       const [tables, setTables] = useState<any[]>([])
       const [restaurantId, setRestaurantId] = useState<any>(null)
       const fetchTables = async () => {
              try {
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/api/table`,
                            {
                                   withCredentials: true,
                            }
                     )
                     const sortedTables = [...data.tables].sort((a, b) => {
                            return (
                                   Number(a.tableNumber.slice(1)) -
                                   Number(b.tableNumber.slice(1))
                            );
                     });
                     setTables(sortedTables)
                     // Get restaurant ID directly from the API response
                     const id = sortedTables[0]?.restaurantId ?? null;
                     setRestaurantId(id ? String(id) : null);
              } catch (error) {
                     console.log("error", error);
              }
       }

       useEffect(() => {
              fetchTables();
              const currCompo = sessionStorage.getItem("adminCompo")
              if (currCompo) {
                     setAdminCompo(currCompo)
              } else {
                     setAdminCompo("Profile")
              }
       }, []);

       // Register the customer-joined listener
       useEffect(() => {
              if (!restaurantId) return;
              socket.connect();
              const joinRestaurant = () => {
                     socket.emit("join-restaurant", String(restaurantId));
              };
              const handleCustomerJoined = (data: any) => {
                     setTables((prevTables: any[]) =>
                            prevTables.map((table) =>
                                   table._id === data.table._id
                                          ? {
                                                 ...table,
                                                 isOccupied: data.table.isOccupied,
                                                 pin: data.table.pin,
                                                 sessionId: data.table.sessionId,
                                          }
                                          : table
                            )
                     );
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });
                     setShowPopUp(true);
              };
              const requestForServedOrder = (data: any) => {
                     console.log("marked-autoServed-Order",data)
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-yellow-500",
                     });
                     setShowPopUp(true);
              };
              if (socket.connected) {
                     joinRestaurant();
              } else {
                     socket.connect();
              }
              socket.on("connect", joinRestaurant);
              socket.on("joined-Table", handleCustomerJoined);
              socket.on("request-for-served", requestForServedOrder);
              return () => {
                     socket.off("connect", joinRestaurant);
                     socket.off("joined-Table", handleCustomerJoined);
                     socket.off("request-for-served", requestForServedOrder);
              };
       }, [restaurantId]);


       return (
              <main className="h-screen relative">

                     {/* Header */}
                     <header className="h-[8vh] w-full fixed top-0 left-0 z-50 bg-white">
                            <Headers />
                     </header>

                     {/* Content */}
                     <section className="h-full w-full fixed top-[7vh] bg-[#1f1f1f]">
                            <Suspense fallback={<PageLoader />}>
                                   {adminCompo === "Menu" && <Menu />}
                                   {adminCompo === "Tables" && <Table tableProps={{ tables, setTables }} />}
                                   {adminCompo === "Profile" && <Profile />}
                                   {adminCompo === "Payments" && <PaymentANDorders paymentProps={{ tables, setTables }} />}
                            </Suspense>
                     </section>

                     {/* Footer */}
                     <footer className="h-[7vh] w-full fixed bottom-0 left-0 z-50 bg-[#1f1f1f]">
                            <Footer
                                   homeCompo={{
                                          adminCompo,
                                          setAdminCompo,
                                   }}
                            />
                     </footer>

                     {showPopUp && <PopUpMsg />}
              </main>
       )
}

export default Admin
