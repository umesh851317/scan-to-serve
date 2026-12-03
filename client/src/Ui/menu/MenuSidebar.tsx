import {
       Plus,
       Search,
       RotateCcw,
} from "lucide-react";

const MenuSidebar = ({ menuSidebarProps }:any) => {
       const { setShowMenuForm, search, setSearch, selectedCategory, setSelectedCategory, selectedType, setSelectedType, selectedPrice, setSelectedPrice, resetFilters, menuItemes } = menuSidebarProps

       const categories = [
              "All Items",
              ...new Set(menuItemes.map((menu: any) => menu.category)),
       ];

       return (
              <aside className="flex h-full w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-gray-800 bg-[#181818] p-4 text-white">

                     {/* Header */}
                     <div>
                            <h2 className="text-lg font-semibold">Menu Management</h2>
                            <p className="mt-1 text-xs text-gray-400">
                                   Manage your restaurant menu
                            </p>
                     </div>

                     {/* Add Menu */}
                     <button
                            type="button"
                            onClick={() => setShowMenuForm(true)}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-500 active:scale-[0.98]"
                     >
                            <Plus size={18} />
                            Add Menu Item
                     </button>

                     {/* Search */}
                     <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                                   Search
                            </label>

                            <div className="flex items-center gap-2 rounded-lg border border-gray-700 bg-[#222222] px-3 focus-within:border-blue-500">
                                   <Search size={17} className="shrink-0 text-gray-400" />

                                   <input
                                          type="search"
                                          value={search}
                                          onChange={(e) => setSearch(e.target.value)}
                                          placeholder="Search menu..."
                                          className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none placeholder:text-gray-500"
                                   />
                            </div>
                     </div>

                     {/* Category */}
                     <section>
                            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                   Categories
                            </h3>

                            <div className="space-y-1">
                                   {categories.map((category: any) => (
                                          <button
                                                 key={category}
                                                 type="button"
                                                 onClick={() => setSelectedCategory(category)}
                                                 className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${selectedCategory === category
                                                        ? "bg-blue-600/15 font-medium text-blue-400"
                                                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                                                        }`}
                                          >
                                                 {category}

                                                 {selectedCategory === category && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                                 )}
                                          </button>
                                   ))}
                            </div>
                     </section>

                     {/* Food Type */}
                     <section>
                            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                   Food Type
                            </h3>

                            <div className="grid grid-cols-2 gap-2">
                                   {[
                                          { label: "Veg", value: "Veg", icon: "🟢" },
                                          { label: "Non-Veg", value: "Non-Veg", icon: "🔴" },
                                   ].map((type) => (
                                          <button
                                                 key={type.value}
                                                 type="button"
                                                 onClick={() =>
                                                        setSelectedType(selectedType === type.value ? "All" : type.value)
                                                 }
                                                 aria-pressed={selectedType === type.value}
                                                 className={`rounded-lg border px-2 py-2.5 text-sm transition ${selectedType === type.value
                                                        ? "border-blue-500 bg-blue-500/10 text-blue-400"
                                                        : "border-gray-700 text-gray-300 hover:bg-white/5"
                                                        }`}
                                          >
                                                 {type.icon} {type.label}
                                          </button>
                                   ))}
                            </div>
                     </section>

                     {/* Price */}
                     <section>
                            <label
                                   htmlFor="menu-price"
                                   className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-400"
                            >
                                   Price Range
                            </label>

                            <select
                                   id="menu-price"
                                   value={selectedPrice}
                                   onChange={(e) => setSelectedPrice(e.target.value)}
                                   className="w-full rounded-lg border border-gray-700 bg-[#222222] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                            >
                                   <option value="All">All prices</option>
                                   <option value="Under ₹100">Under ₹100</option>
                                   <option value="₹100 - ₹200">₹100 - ₹200</option>
                                   <option value="₹200 - ₹500">₹200 - ₹500</option>
                                   <option value="Above ₹500">Above ₹500</option>
                            </select>
                     </section>

                     {/* Reset */}
                     <button
                            type="button"
                            onClick={resetFilters}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 px-3 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                     >
                            <RotateCcw size={15} />
                            Reset Filters
                     </button>
              </aside>
       );
};

export default MenuSidebar;
