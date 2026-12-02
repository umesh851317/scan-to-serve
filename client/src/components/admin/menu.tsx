import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import axios from "axios";

import MenuCard from "../../Ui/menu/MenuCard";
import MenuSidebar from "../../Ui/menu/MenuSidebar";
import DeleteMenu from "../../Ui/menu/DeleteMenu";
const MenuForm = lazy(() => import("../../Ui/menu/menuForm"));
const Menu = () => {
       const [menuItemes, setMenuItemes] = useState<any[]>([]);
       const [menuID, setMenuID] = useState<any>(null);

       const [showDelete, setShowDelete] = useState(false);
       const [showMenuForm, setShowMenuForm] = useState(false);

       // Loading and error states
       const [loading, setLoading] = useState(true);
       const [error, setError] = useState("");

       // Filter states
       const [search, setSearch] = useState("");
       const [selectedCategory, setSelectedCategory] = useState("All Items");
       const [selectedType, setSelectedType] = useState("All");
       const [selectedPrice, setSelectedPrice] = useState("All");

       // Fetch menu items
       const GetMenuItme = async () => {
              try {
                     setLoading(true);
                     setError("");
                     const { data } = await axios.get(
                            `${import.meta.env.VITE_API}/api/menu`,
                            {
                                   withCredentials: true,
                            }
                     );

                     if (data.success) {
                            setMenuItemes(data.menuItemes ?? []);
                     } else {
                            setMenuItemes([]);
                            setError("Unable to fetch menu items.");
                     }
              } catch (error) {
                     console.error("Error fetching menu:", error);
                     setError("Failed to load menu. Please try again.");
              } finally {
                     setLoading(false);
              }
       };

       useEffect(() => {
              GetMenuItme();
       }, []);

       // Reset all filters
       const resetFilters = () => {
              setSearch("");
              setSelectedCategory("All Items");
              setSelectedType("All");
              setSelectedPrice("All");
       };

       // Filter menu items
       const filteredMenuItems = useMemo(() => {
              return menuItemes.filter((menu) => {
                     // Search by item name
                     const matchesSearch = menu.name
                            ?.toLowerCase()
                            .includes(search.trim().toLowerCase());

                     // Category filter
                     // Change menu.category if your schema uses another field.
                     const matchesCategory =
                            selectedCategory === "All Items" ||
                            menu.category === selectedCategory;

                     // Veg / Non-Veg filter
                     const matchesType =
                            selectedType === "All" ||
                            (selectedType === "Veg" && menu.isVeg === true) ||
                            (selectedType === "Non-Veg" && menu.isVeg === false);

                     // Price filter
                     const price = Number(menu.price);

                     let matchesPrice = true;

                     switch (selectedPrice) {
                            case "Under ₹100":
                                   matchesPrice = price < 100;
                                   break;

                            case "₹100 - ₹200":
                                   matchesPrice = price >= 100 && price <= 200;
                                   break;

                            case "₹200 - ₹500":
                                   matchesPrice = price > 200 && price <= 500;
                                   break;

                            case "Above ₹500":
                                   matchesPrice = price > 500;
                                   break;

                            default:
                                   matchesPrice = true;
                     }

                     return (
                            matchesSearch &&
                            matchesCategory &&
                            matchesType &&
                            matchesPrice
                     );
              });
       }, [
              menuItemes,
              search,
              selectedCategory,
              selectedType,
              selectedPrice,
       ]);

       return (
              <div className="flex h-full min-h-0 overflow-hidden bg-[#202020] pb-26">

                     {/* LEFT SIDEBAR */}
                     <MenuSidebar menuSidebarProps={{
                            setShowMenuForm, search, setSearch, selectedCategory, setSelectedCategory, selectedType, setSelectedType, selectedPrice, setSelectedPrice, resetFilters, menuItemes
                     }} />

                     {/* RIGHT CONTENT */}
                     <div className="min-w-0 flex-1 overflow-y-auto p-4">

                            {/* Menu heading */}
                            <div className="mb-5 flex items-center justify-between gap-3">
                                   <div>
                                          <h1 className="text-xl font-semibold text-white">
                                                 Menu Items
                                          </h1>

                                          <p className="mt-1 text-sm text-gray-400">
                                                 {loading
                                                        ? "Loading menu..."
                                                        : `${filteredMenuItems.length} items found`}
                                          </p>
                                   </div>

                                   {(search ||
                                          selectedCategory !== "All Items" ||
                                          selectedType !== "All" ||
                                          selectedPrice !== "All") && (
                                                 <button
                                                        type="button"
                                                        onClick={resetFilters}
                                                        className="text-sm text-blue-400 hover:text-blue-300"
                                                 >
                                                        Clear filters
                                                 </button>
                                          )}
                            </div>

                            {/* Loading state */}
                            {loading ? (
                                   <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                          {Array.from({ length: 6 }, (_, index) => (
                                                 <div
                                                        key={index}
                                                        className="animate-pulse overflow-hidden rounded-xl bg-[#262626]"
                                                 >
                                                        <div className="h-48 bg-gray-700" />

                                                        <div className="space-y-3 p-4">
                                                               <div className="h-5 w-3/4 rounded bg-gray-700" />
                                                               <div className="h-4 w-full rounded bg-gray-700" />
                                                               <div className="h-4 w-1/3 rounded bg-gray-700" />

                                                               <div className="flex gap-3 pt-2">
                                                                      <div className="h-9 flex-1 rounded-lg bg-gray-700" />
                                                                      <div className="h-9 flex-1 rounded-lg bg-gray-700" />
                                                               </div>
                                                        </div>
                                                 </div>
                                          ))}
                                   </div>
                            ) : filteredMenuItems.length > 0 ? (
                                   // Menu cards
                                   <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                          {filteredMenuItems.map((menu) => (
                                                 <MenuCard
                                                        key={menu._id}
                                                        menuData={{
                                                               menu,
                                                               setMenuID,
                                                               menuItemes,
                                                               setShowDelete,
                                                               setShowMenuForm,
                                                        }}
                                                 />
                                          ))}
                                   </div>
                            ) : (
                                   // Empty state
                                   <div className="flex flex-col items-center justify-center py-20 text-center">
                                          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-800 text-3xl">
                                                 🍽️
                                          </div>

                                          <h2 className="text-lg font-semibold text-white">
                                                 {menuItemes.length === 0
                                                        ? "Your menu is empty"
                                                        : "No matching menu items"}
                                          </h2>

                                          <p className="mt-2 max-w-sm text-sm text-gray-400">
                                                 {menuItemes.length === 0
                                                        ? "Add your first menu item to get started."
                                                        : "Try changing your search or filters to find menu items."}
                                          </p>

                                          {menuItemes.length === 0 ? (
                                                 <button
                                                        type="button"
                                                        onClick={() => setShowMenuForm(true)}
                                                        className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                                                 >
                                                        + Add Menu Item
                                                 </button>
                                          ) : (
                                                 <button
                                                        type="button"
                                                        onClick={resetFilters}
                                                        className="mt-5 rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
                                                 >
                                                        Reset Filters
                                                 </button>
                                          )}
                                   </div>
                            )}
                     </div>

                     {/* ADD / EDIT MENU MODAL */}
                     {showMenuForm && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                                   <div className="relative h-[82vh] w-full max-w-3xl overflow-hidden rounded-2xl">
                                          <div className="custom-scrollbar h-full overflow-y-auto">
                                                 <Suspense
                                                        fallback={
                                                               <div className="flex h-full min-h-96 items-center justify-center text-gray-300">
                                                                      Loading menu form...
                                                               </div>
                                                        }
                                                 >
                                                        <MenuForm
                                                               menuData={{
                                                                      setShowMenuForm,
                                                                      menuID,
                                                                      setMenuID,
                                                                      menuItemes,
                                                                      setMenuItemes,
                                                               }}
                                                        />
                                                 </Suspense>
                                          </div>
                                   </div>
                            </div>
                     )}

                     {/* DELETE MODAL */}
                     {showDelete && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                                   <DeleteMenu
                                          menuData={{
                                                 menuID,
                                                 setMenuID,
                                                 setMenuItemes,
                                                 setShowDelete,
                                          }}
                                   />
                            </div>
                     )}
              </div>
       );
};

export default Menu;
