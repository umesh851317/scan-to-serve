import React, { useEffect, useState } from 'react'
import TableList from '../../Ui/payment&orders/TableList'
import SessionDetails from '../../Ui/payment&orders/sessionDetails';
import axios from 'axios';
import { Loader } from 'lucide-react';
import socket from '../../socket/socket';
import { usePopup } from '../../context/Popup';

const PaymentANDorders = ({ paymentProps }: any) => {
       const { tables, setTables } = paymentProps
       const [loading, setLoading] = useState(false)
       const [selectedTable, setSelectedTable] = useState<any>({});
       const [cashRequest, setCashRequest] = useState<any[]>([])
       const [tableMembers, setTableMembers] = useState<any[]>([]);
       const [sessionOrders, setSessionOrders] = useState<any>([])
       const { setPopup, setShowPopUp } = usePopup();
       const [isSessionEnd, setIsSessionEnd] = useState(false);
       const [paymentRequest, setPaymentRequest] = useState<any>([])
       const fetchTableSession = async () => {
              setLoading(true)
              try {
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/api/payment/${selectedTable.sessionId}`,
                            {
                                   withCredentials: true,
                            }
                     )
                     if (data.success) {
                            setTableMembers(data.response.members)
                            setSessionOrders(data.response.SessionOrders)
                            setIsSessionEnd(data.response?.sessionEnd)
                     }
              } catch (error: any) {
                     console.log("error", error);
                     if (error.response) {
                            setPopup({
                                   msg: error.response.data.message,
                                   bgColor: "bg-red-500"
                            })
                     }
                     setShowPopUp(true)
              } finally {
                     setLoading(false)
              }
       }
       const fetchPaymentRequest = async () => {
              setLoading(true)
              try {
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/api/payment`,
                            {
                                   withCredentials: true,
                            }
                     )
                     if (data.success) {
                            setPaymentRequest(data.paymentRequest);
                     }
              } catch (error: any) {
                     console.log("error", error);
                     if (error.response) {
                            setPopup({
                                   msg: error.response.data.message,
                                   bgColor: "bg-red-500"
                            })
                     }
                     setShowPopUp(true)
              } finally {
                     setLoading(false)
              }
       }
       useEffect(() => {
              fetchPaymentRequest();
       }, [])
       useEffect(() => {
              if (selectedTable !== null && selectedTable.isOccupied) {
                     fetchTableSession();
              }
              const joinRestaurant = () => {
                     socket.emit("join-restaurant", String(tables[0]?.restaurantId));
              }
              const handleNewMember = (data: any) => {
                     if (selectedTable == null) {
                            setSelectedTable(data?.table)
                     }
                     if (selectedTable?.sessionId !== data?.table?.sessionId && selectedTable?._id == data?.table?._id) {
                            setSelectedTable(data?.table)
                     }
                     if (data.sessionId == selectedTable.sessionId) {
                            setTableMembers((prev: any[]) => {
                                   const exists = prev.some(
                                          (member) => member._id === data.member._id
                                   );
                                   if (exists) return prev;
                                   return [...prev, data.member];
                            });
                     }
              }
              const handleEndSession = (data: any) => {
                     if (data?.sessionId == selectedTable?.sessionId) {
                            setIsSessionEnd(true)
                     }
              }
              const handleNewOrder = (data: any) => {
                     // Add the new order to the kitchen dashboard
                     setSessionOrders((prevOrders: any[]) => {
                            return [data.newOrder, ...prevOrders];
                     });
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });
                     setShowPopUp(true);
              }
              const updateOrderStatus = (data: any) => {
                     if (selectedTable && selectedTable.sessionId == data.sessionId) {
                            setSessionOrders((prevOrders: any) =>
                                   prevOrders.map((order: any) =>
                                          order._id === data.orderId
                                                 ? { ...order, status: data.orderStatus }
                                                 : order
                                   )
                            );
                     }
                     setPopup({
                            msg: data.message,
                            bgColor: data.orderStatus === "Ready"
                                   ? "bg-green-500"
                                   : "bg-yellow-500"
                     })
                     setShowPopUp(true)
              }
              const newPaymentRequest = (data: any) => {
                     setPaymentRequest((previesRequest: any) => {
                            return [...previesRequest, data.paymentDetails]
                     })
                     if (selectedTable && selectedTable.sessionId == data.paymentDetails.sessionId) {
                            setCashRequest((previesRequest: any) => {
                                   return [...previesRequest, data.paymentDetails]
                            })

                            setSessionOrders((previous: any) =>
                                   previous.map((order: any) => {
                                          const isMatched = data.paymentDetails.orderDetails.some(
                                                 (detail: any) => String(detail.orderId) === String(order._id)
                                          );

                                          return isMatched && order.paymentStatus === "UNPAID"
                                                 ? { ...order, paymentStatus: "PENDING" }
                                                 : order;
                                   })
                            );
                     }
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-yellow-500"
                     })
                     setShowPopUp(true)
              }
              const handleServedOrder = (data: any) => {
                     if (selectedTable && selectedTable.sessionId == data.sessionId) {
                            setSessionOrders((prevOrders: any[]) => {
                                   return prevOrders.map((order: any) => {
                                          return String(order._id) === String(data.orderId)
                                                 ? {
                                                        ...order,
                                                        status: "Served",
                                                 }
                                                 : order;
                                   });
                            });
                     }
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });
                     setShowPopUp(true);
              }
              const handleUpdateOrder = (data: any) => {
                     if (selectedTable && selectedTable.sessionId === data.sessionId) {
                            setSessionOrders((prevOrders: any) =>
                                   prevOrders.map((order: any) => {
                                          if (order._id !== data.orderId) {
                                                 return order;
                                          }
                                          return {
                                                 ...order,
                                                 // Update item quantities
                                                 orders: order.orders.map((item: any) => {
                                                        const updatedItem = data.updateItem.find(
                                                               (updated: any) => updated.id === item._id
                                                        );
                                                        return updatedItem
                                                               ? {
                                                                      ...item,
                                                                      quantity: updatedItem.quantity
                                                               }
                                                               : item;
                                                 }),
                                                 // Update total amount
                                                 orderTotal: data.totalAmount
                                          };
                                   })
                            );
                     }

                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });

                     setShowPopUp(true);
              };
              const handleCancelOrder = (data: any) => {
                     if (selectedTable && selectedTable.sessionId == data.sessionId) {
                            setSessionOrders((prevOrders: any) =>
                                   prevOrders.map((order: any) =>
                                          order._id === data.orderId
                                                 ? {
                                                        ...order,
                                                        status: "Cancel"
                                                 }
                                                 : order
                                   )
                            );
                     }
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });
                     setShowPopUp(true);
              }
              const handlecustomerNotReceived = (data: any) => {
                     if (selectedTable && selectedTable.sessionId == data.sessionId) {
                            setSessionOrders((prevOrders: any) =>
                                   prevOrders.map((order: any) =>
                                          order._id === data.orderId
                                                 ? {
                                                        ...order,
                                                        status: data.status
                                                 }
                                                 : order
                                   )
                            );
                     }
                     setPopup({
                            msg: data.message,
                            bgColor: "bg-green-500",
                     });
                     setShowPopUp(true);
              }

              if (socket.connected)
                     joinRestaurant();
              else
                     socket.connect();

              socket.on("connect", joinRestaurant);
              socket.on("joined-Table", handleNewMember);
              socket.on("end-sessionByCustomer", handleEndSession);
              socket.on("new-Order", handleNewOrder);
              socket.on("update-OrderStatus", updateOrderStatus);
              socket.on("cash-Payment-Request", newPaymentRequest);
              socket.on("marked-autoServed-Order", handleServedOrder);
              socket.on("update-Order", handleUpdateOrder);
              socket.on("cancel-Order", handleCancelOrder);
              socket.on("customer-not-received", handlecustomerNotReceived);

              return () => {
                     socket.off("connect", joinRestaurant);
                     socket.off("joined-Table", handleNewMember);
                     socket.off("end-session", handleEndSession);
                     socket.off("new-Order", handleNewOrder);
                     socket.off("update-OrderStatus", updateOrderStatus);
                     socket.off("cash-Payment-Request", newPaymentRequest);
                     socket.off("marked-autoServed-Order", handleServedOrder);
                     socket.off("update-Order", handleUpdateOrder);
                     socket.off("cancel-Order", handleCancelOrder);
                     socket.off("customer-not-received", handlecustomerNotReceived);
              };
       }, [selectedTable])
       return (
              <section className="bg-[#1f1f1f] h-full text-white flex flex-col pb-24 ">
                     <div className="flex h-full w-full overflow-hidden bg-[#1f1f1f]">

                            {/* LEFT - TABLE LIST */}
                            <TableList
                                   tableListProps={{
                                          tables,
                                          selectedTable,
                                          setSelectedTable,
                                          cashRequest, setCashRequest,
                                          paymentRequest
                                   }} />

                            {/* RIGHT - TABLE DETAILS */}
                            <div className="min-w-0 flex-1 overflow-y-auto">
                                   {selectedTable ? (
                                          loading ? (
                                                 <div className='flex h-full items-center justify-center'>
                                                        <Loader size={35} className='animate-spin'></Loader>
                                                 </div>
                                          ) : (
                                                 <SessionDetails
                                                        sessionDetailsProps={{
                                                               table: selectedTable,
                                                               cashRequest,
                                                               members: tableMembers,
                                                               sessionOrders, setSessionOrders,
                                                               loading, setLoading,
                                                               setTables, setSelectedTable,
                                                               isSessionEnd, setIsSessionEnd,
                                                               setCashRequest, setPaymentRequest,
                                                        }}
                                                 />
                                          )

                                   ) : (
                                          <div className="flex flex-col h-full items-center justify-center">
                                                 <p className="text-lg font-semibold text-gray-300">
                                                        Select a table
                                                 </p>

                                                 <p className="mt-1 text-sm text-gray-500">
                                                        Select a table to view orders and payment details
                                                 </p>
                                          </div>
                                   )}
                            </div>

                     </div>
              </section>
       )
}

export default React.memo(PaymentANDorders);