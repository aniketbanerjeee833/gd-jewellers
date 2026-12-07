// import { useRef, useState, useEffect } from "react";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useDispatch } from "react-redux";
// import { toast } from "react-toastify";
// import { X } from "lucide-react";

// import { itemFormSchema } from "../../schema/itemFormSchema";
// import {
//     itemApi,
//     useAddCategoryMutation,
//     useAddItemMutation,
//     useGetAllCategoriesQuery,
// } from "../../redux/api/itemApi";
// import { useGetAllItemUnitsQuery } from "../../redux/api/itemApi";
// import SelectUnitModal from "./SelectUnitModal";
// import { purchaseApi } from "../../redux/api/purchaseApi";
// import { saleApi } from "../../redux/api/saleApi";
// import { useGetAllSettingsQuery } from "../../redux/api/Settings/settingsApi";
// import { useGetAllTaxesAndGSTSettingsQuery } from "../../redux/api/Settings/taxesAndGSTSettingsApi";

// export default function AddItemModal({ onClose, onSave, defaultItemType = "Product" }) {
//     const dispatch = useDispatch();
//     const dropdownRef = useRef(null);

//     const {
//         register,
//         handleSubmit,
//         setValue,
//         watch,
//         formState: { errors },
//     } = useForm({
//         resolver: zodResolver(itemFormSchema),
//         defaultValues: {
//             Item_Type: defaultItemType,   // ← pre-selects the toggle
//         },
//     });

//     const { data: itemUnitsFetched } = useGetAllItemUnitsQuery();
//     const itemUnits = itemUnitsFetched;
//      const { data: settingsData } = useGetAllSettingsQuery();
//      const settings = settingsData?.settings || [];

//   const showMRP =
//   Number(
//     settings.find(
//       (s) => s.setting_key === "show_mrp"
//     )?.setting_value
//   ) === 1;

// const calculateSalePriceFromMRP =
//   Number(
//     settings.find(
//       (s) =>
//         s.setting_key ===
//         "calculate_sale_price_from_mrp_disc"
//     )?.setting_value
//   ) === 1;
//     const { data: taxesGSTSettingsData } = useGetAllTaxesAndGSTSettingsQuery();
  
//     const taxesGSTSettings =taxesGSTSettingsData?.settings || [];

    
//     const enableHSNCode =
//     Number(
//       taxesGSTSettings.find(
//         (s) =>
//           s.setting_key ===
//           "enable_hsn_sac"
//       )?.setting_value
//     ) === 1;
  

//     const { data: categories } = useGetAllCategoriesQuery();

//     const [addItem, { isLoading: isAddingItem }] = useAddItemMutation();
//     const [addCategory] = useAddCategoryMutation();

//     //const [activeTab, setActiveTab] = useState("Items");
//     const [activeTab, setActiveTab] = useState("Pricing"); // was "Items"
//     const [open, setOpen] = useState(false);
//     const [selected, setSelected] = useState(null);
//     const [search, setSearch] = useState("");
//     const [showCategoryModal, setShowCategoryModal] = useState(false);
//     const [newCategory, setNewCategory] = useState("");
//     const [showSelectUnitModal, setShowSelectUnitModal] = useState(false);

//     const primaryUnit = watch("Primary_Unit");
//     const secondaryUnit = watch("Secondary_Unit");
//     const conversionRate = watch("Conversion_Rate");

//     const itemType = watch("Item_Type") || "Product";
//     {/* label text swaps based on Item_Type — table/schema stays Item_Name, Item_HSN etc. unchanged */ }
//     const fieldLabel = (base) => (itemType === "Service" ? `Service ${base}` : `Item ${base}`);
//     //const TABS = itemType === "Service" ? ["Items"] : ["Items", "Stock"];

//     // keep activeTab valid if it becomes "Stock" while itemType flips to Service
//     useEffect(() => {
//         if (itemType === "Service" && activeTab === "Stock") {
//             setActiveTab("Items");
//         }
//     }, [itemType, activeTab]);

//     useEffect(() => {
//         const handleClickOutside = (e) => {
//             if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//                 setOpen(false);
//             }
//         };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, []);

//     const handleSelect = (cat) => {
//         setSelected(cat);
//         setValue("Item_Category", cat, { shouldValidate: true });
//         setOpen(false);
//     };

//     const handleAddCategory = async () => {
//         if (newCategory.trim() === "") return;

//         try {
//             const res = await addCategory({
//                 body: { Item_Category: newCategory.trim() },
//             });

//             const data = res?.data || res;

//             if (data?.success) {
//                 const addedCat = newCategory.trim();

//                 setSelected(addedCat);
//                 setValue("Item_Category", addedCat, { shouldValidate: true });
//                 setSearch(addedCat);

//                 dispatch(itemApi.util.invalidateTags(["Category"]));

//                 setShowCategoryModal(false);
//                 setNewCategory("");
//                 setOpen(false);
//             } else {
//                 toast.error(data?.message || "Failed to add category");
//             }
//         } catch (err) {
//             console.error("❌ Error adding category:", err);
//             toast.error("Something went wrong");
//         }
//     };

//     const onSubmit = async (data) => {
//         try {
//             const res = await addItem({ body: data }).unwrap();

//             toast.success(res?.message || "New Item added successfully!");

//             if (onSave) {
//                 onSave(res?.item || null);
//             }

//             if (onClose) {
//                 onClose();
//             }
//             dispatch(itemApi.util.invalidateTags(["Item", "ItemLedger"]));
//             dispatch(purchaseApi.util.invalidateTags(["Purchase"]));
//             dispatch(saleApi.util.invalidateTags(["Sale"]));
//         } catch (error) {
//             console.error("Submission failed:", error);
//             toast.error(error?.data?.message || "Failed to add new item");
//         }
//     };
//     const formValues = watch()
//     console.log(formValues)



// // useEffect(() => {
// //   const mrpNum = Number(mrp);
// //   const discountNum = Number(discountOnMrp);

// //   if (mrpNum > 0 && discountNum >= 0) {
// //     const calculated = mrpNum - (mrpNum * discountNum) / 100;
// //     setValue("Sale_Price", calculated.toFixed(2), { shouldValidate: true, shouldDirty: true });
// //   }
// // }, [mrp, discountOnMrp, setValue]);
// const mrp = watch("MRP");
// const discountOnMrp = watch("Discount_On_MRP_For_Sale");

// useEffect(() => {
//   // MRP calculation setting is OFF
//   if (!calculateSalePriceFromMRP) return;

//   const mrpNum = Number(mrp);
//   const discountNum = Number(discountOnMrp);

//   if (mrpNum > 0 && discountNum >= 0) {
//     const calculated =
//       mrpNum - (mrpNum * discountNum) / 100;

//     setValue(
//       "Sale_Price",
//       calculated.toFixed(2),
//       {
//         shouldValidate: true,
//         shouldDirty: true,
//       }
//     );
//   }
// }, [
//   mrp,
//   discountOnMrp,
//   calculateSalePriceFromMRP,
//   setValue,
// ]);
//     return (
//         <>
//             <div
//                 className="fixed inset-0 z-50 flex items-center justify-center w-full"
//                 style={{
//                     backgroundColor: "rgba(39, 19, 19, 0.3)",
//                     backdropFilter: "blur(4px)",
//                     padding: "1rem",
//                     marginTop: "50px",
//                 }}
//                 onClick={onClose}
//             >
//                 <div
//                     className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6 overflow-y-auto max-h-[90vh]"
//                     onClick={(e) => e.stopPropagation()}
//                 >
//                     {/* <div className="flex justify-between items-center mb-6" style={{ paddingBottom: "10px" }}>
//                         <div className="flex flex-col">
//                             <h4 className="text-xl font-semibold text-gray-900">Add New Item</h4>
//                             <p className="text-gray-500 text-sm">Add new item details</p>
//                         </div>
//                         <style>{`
//   .item-toggle {
//     position: relative;
//     width: 44px;
//     height: 24px;
//     background: #4CA1AF;
//     border-radius: 999px;
//     cursor: pointer;
//     transition: background 0.2s;
//     flex-shrink: 0;
//   }
//   .item-toggle::after {
//     content: "";
//     position: absolute;
//     top: 3px;
//     left: 3px;
//     width: 18px;
//     height: 18px;
//     background: white;
//     border-radius: 50%;
//     transition: transform 0.2s;
//     box-shadow: 0 1px 3px rgba(0,0,0,.15);
//   }
//   .item-toggle.on::after {
//     transform: translateX(20px);
//   }
// `}</style>

//                         <div className="flex items-center gap-3">
//                             <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Product</span>
//                             <div
//                                 className={`item-toggle ${itemType === "Service" ? "on" : ""}`}
//                                 onClick={() => {
//                                     const next = itemType === "Product" ? "Service" : "Product";
//                                     setValue("Item_Type", next, { shouldValidate: true, shouldDirty: true });
//                                     if (next === "Service" && activeTab === "Stock") {
//                                         setActiveTab("Pricing");
//                                     }
//                                 }}
//                             />
//                             <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Service</span>
//                         </div>
//                         <button
//                             type="button"
//                             style={{ backgroundColor: "transparent" }}
//                             onClick={onClose}
//                             className="text-gray-500 hover:text-gray-700"
//                         >
//                             <X size={22} />
//                         </button>
//                     </div> */}
//                     <div className="flex justify-between items-center mb-6" style={{ paddingBottom: "10px" }}>

//     <style>{`
//   .item-toggle {
//     position: relative;
//     width: 44px;
//     height: 24px;
//     background: #4CA1AF;
//     border-radius: 999px;
//     cursor: pointer;
//     transition: background 0.2s;
//     flex-shrink: 0;
//   }
//   .item-toggle::after {
//     content: "";
//     position: absolute;
//     top: 3px;
//     left: 3px;
//     width: 18px;
//     height: 18px;
//     background: white;
//     border-radius: 50%;
//     transition: transform 0.2s;
//     box-shadow: 0 1px 3px rgba(0,0,0,.15);
//   }
//   .item-toggle.on::after {
//     transform: translateX(20px);
//   }
// `}</style>

//     {/* LEFT SIDE — title + toggle grouped together */}
//     <div className="flex items-center gap-6">
//         <div className="flex flex-col">
//             <h4 className="text-xl font-semibold text-gray-900">Add New Item</h4>
//             <p className="text-gray-500 text-sm">Add new item details</p>
//         </div>

//         <div className="flex items-center gap-3">
//             <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Product</span>
//             <div
//                 className={`item-toggle ${itemType === "Service" ? "on" : ""}`}
//                 onClick={() => {
//                     const next = itemType === "Product" ? "Service" : "Product";
//                     setValue("Item_Type", next, { shouldValidate: true, shouldDirty: true });
//                     if (next === "Service" && activeTab === "Stock") {
//                         setActiveTab("Pricing");
//                     }
//                 }}
//             />
//             <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Service</span>
//         </div>
//     </div>

//     {/* RIGHT SIDE — close button only */}
//     <button
//         type="button"
//         style={{ backgroundColor: "transparent" }}
//         onClick={onClose}
//         className="text-gray-500 hover:text-gray-700"
//     >
//         <X size={22} />
//     </button>
// </div>



//                     <input type="hidden" {...register("Item_Type")} />

//                     <form onSubmit={handleSubmit(onSubmit)}>

//                         {/* ══════════ ALWAYS VISIBLE ══════════ */}
//                         <div className="flex gap-4">

//                             <div style={{ width: "50%" }} className="relative " ref={dropdownRef}>
//                                 <span className="active">Category</span>
//                                 <input
//                                     type="text"
//                                     value={search}
//                                     onClick={() => setOpen((prev) => !prev)}
//                                     onChange={(e) => setSearch(e.target.value)}
//                                     placeholder="Search category"
//                                     className="w-full outline-none border-b-2 text-gray-900"
//                                 />
//                                 {open && (
//                                     <div className="absolute z-20 flex flex-col mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
//                                         <span
//                                             onClick={() => { setShowCategoryModal(true); setOpen(false); }}
//                                             className="w-full text-left px-3 py-2 text-[#4CA1AF] font-medium hover:bg-gray-100 cursor-pointer"
//                                         >
//                                             + Add Category
//                                         </span>
//                                         {categories
//                                             ?.filter((cat) => cat.Item_Category.toLowerCase().includes(search.toLowerCase()))
//                                             .map((cat, i) => (
//                                                 <div
//                                                     key={i}
//                                                     onClick={() => { handleSelect(cat.Item_Category); setSearch(cat.Item_Category); }}
//                                                     className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
//                                                 >
//                                                     {cat.Item_Category}
//                                                 </div>
//                                             ))}
//                                         {categories?.filter((cat) => cat.Item_Category.toLowerCase().includes(search.toLowerCase())).length === 0 && (
//                                             <p className="px-3 py-2 text-gray-500">No categories found</p>
//                                         )}
//                                     </div>
//                                 )}
//                                 <input type="hidden" {...register("Item_Category")} value={selected || ""} />

//                                 {showCategoryModal && (
//                                     <div
//                                         style={{
//                                             position: "fixed", inset: 0, display: "flex", alignItems: "center",
//                                             justifyContent: "center", backgroundColor: "rgba(0,0,0,0.4)",
//                                             backdropFilter: "blur(4px)", zIndex: 60,
//                                         }}
//                                         onClick={() => setShowCategoryModal(false)}
//                                     >
//                                         <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative" onClick={(e) => e.stopPropagation()}>
//                                             <button type="button" style={{ backgroundColor: "transparent" }} onClick={() => setShowCategoryModal(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">✕</button>
//                                             <h4 className="text-lg font-semibold mb-4">Add New Category</h4>
//                                             <input
//                                                 type="text"
//                                                 value={newCategory}
//                                                 onChange={(e) => setNewCategory(e.target.value)}
//                                                 className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
//                                                 placeholder="Enter category name"
//                                                 style={{ marginBottom: "0px" }}
//                                             />
//                                             <div className="flex justify-end gap-3">
//                                                 <button type="button" style={{ backgroundColor: "lightgray" }} onClick={() => setShowCategoryModal(false)} className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
//                                                 <button type="button" onClick={handleAddCategory} style={{ backgroundColor: "#4CA1AF" }} className="px-4 py-2 rounded-md bg-[#4CA1AF] text-white hover:bg-[#5c52d4]">Add</button>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>

//                             <div className="input-field col s6" style={{ width: "50%", marginTop: "0px" }}>
//                                 <span className="active">
//                                     {fieldLabel("Name")}
//                                     <span className="text-red-500 font-bold text-lg">&nbsp;*</span>
//                                 </span>
//                                 <input
//                                     type="text"
//                                     id="Item_Name"
//                                     {...register("Item_Name")}
//                                     placeholder=" Item Name"
//                                     className="w-full outline-none border-b-2 text-gray-900"
//                                     style={{ marginBottom: "0px" }}
//                                 />
//                                 {errors?.Item_Name && (
//                                     <p className="text-red-500 text-xs mt-1">{errors?.Item_Name?.message}</p>
//                                 )}
//                             </div>
//                         </div>

//                         <div className="flex gap-4 mt-4">

//                             <div className="input-field col s6" style={{ width: "50%" }}>
//                                 <span className="active">Item Code</span>
//                                 <div className="flex items-center gap-2">
//                                     <input
//                                         type="text"
//                                         id="Item_Code"
//                                         {...register("Item_Code")}
//                                         placeholder="Item Code"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                     />
//                                     {/* <button
//                                     type="button"
//                                     onClick={() => {
//                                         const generated = `ITM${Date.now().toString().slice(-6)}`;
//                                         setValue("Item_Code", generated, { shouldValidate: true, shouldDirty: true });
//                                     }}
//                                     className="px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap"
//                                     style={{ backgroundColor: "#4CA1AF22", color: "#4CA1AF", border: "none" }}
//                                 >
//                                     Assign Code
//                                 </button> */}
//                                 </div>
//                                 {errors?.Item_Code && (
//                                     <p className="text-red-500 text-xs mt-1">{errors?.Item_Code?.message}</p>
//                                 )}
//                             </div>

//                             {enableHSNCode &&(<div className="input-field col s6" style={{ width: "50%" }}>
//                                 <span className="active">{fieldLabel("HSN Code")}</span>
//                                 <input
//                                     type="text"
//                                     id="Item_HSN"
//                                     {...register("Item_HSN")}
//                                     placeholder=" Item HSN Code"
//                                     className="w-full outline-none border-b-2 text-gray-900"
//                                     maxLength={8}
//                                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ""); }}
//                                     style={{ marginBottom: "0px" }}
//                                 />
//                                 {errors?.Item_HSN && (
//                                     <p className="text-red-500 text-xs mt-1">{errors?.Item_HSN?.message}</p>
//                                 )}
//                             </div>)}

//                             <div className="input-field col s6" style={{ width: "50%" }}>
//                                 <span className="active">{fieldLabel("Unit")}</span>
//                                 <div className="mt-2">
//                                     <button
//                                         type="button"
//                                         onClick={() => setShowSelectUnitModal(true)}
//                                         className="px-4 py-2 rounded-md border"
//                                         style={{ backgroundColor: "white", borderColor: "#4CA1AF", color: "#4CA1AF" }}
//                                     >
//                                         {primaryUnit ? "Change Unit" : "Select Unit"}
//                                     </button>
//                                     {primaryUnit && (
//                                         <div className="mt-2 text-sm text-gray-600">
//                                             <span>Primary: <strong>{primaryUnit}</strong></span>
//                                             {secondaryUnit && (
//                                                 <>
//                                                     <span className="ml-3">Secondary: <strong>{secondaryUnit}</strong></span>
//                                                     <div className="mt-1 text-[#4CA1AF]">
//                                                         1 {primaryUnit} = {conversionRate} {secondaryUnit}
//                                                     </div>
//                                                 </>
//                                             )}
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>

//                         </div>



//                         {/* ══════════ TABS ══════════ */}
//                         <div className="flex gap-6 w-full mt-6 mb-3">
//                             <div className="flex space-x-8">
//                                 {(itemType === "Service" ? ["Pricing"] : ["Pricing", "Stock"]).map((tab) => (
//                                     <button
//                                         type="button"
//                                         key={tab}
//                                         onClick={() => setActiveTab(tab)}
//                                         style={{
//                                             cursor: "pointer",
//                                             backgroundColor: "transparent",
//                                             border: "none",
//                                             outline: "none",
//                                             padding: "0.5rem 1rem",
//                                             borderBottom: activeTab === tab ? "2px solid #4CA1AF" : "2px solid transparent",
//                                             color: activeTab === tab ? "#4CA1AF" : "gray",
//                                             fontWeight: activeTab === tab ? "600" : "500",
//                                         }}
//                                     >
//                                         {tab}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>

//                         {/* ══════════ PRICING TAB ══════════ */}
//                         {activeTab === "Pricing" && (
//                             <div className="mt-2">

//                                 {/* <div className="p-4 border rounded-md mb-4"> */}
//                                 {/* <p className="font-semibold mb-3">MRP</p> */}
//                                 <div className="flex gap-4">
//                                     {showMRP &&(<div className="input-field col s6">
//                                         <span className="active">MRP</span>
//                                         <input
//                                             type="text"
//                                             placeholder="MRP"
//                                             className="w-full outline-none border-b-2 text-gray-900"
//                                             {...register("MRP")}
//                                             onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                             style={{ marginBottom: "0px" }}
//                                         />
//                                         {errors?.MRP && <p className="text-red-500 text-xs mt-1">{errors?.MRP?.message}</p>}
//                                     </div>)}
//                                     {showMRP && calculateSalePriceFromMRP && (<div className="input-field col s6">
//                                         <span className="active">Disc. On MRP For Sale (%)</span>
//                                         <input
//                                             type="text"
//                                             placeholder="Discount %"
//                                             className="w-full outline-none border-b-2 text-gray-900"
//                                             {...register("Discount_On_MRP_For_Sale")}
//                                             onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                             style={{ marginBottom: "0px" }}
//                                         />
//                                         {errors?.Discount_On_MRP_For_Sale && (
//                                             <p className="text-red-500 text-xs mt-1">{errors?.Discount_On_MRP_For_Sale?.message}</p>
//                                         )}
//                                     </div>)}
//                                 </div>
//                                 {/* </div> */}
//                                 {/* <div className="p-4 border rounded-md mb-4"> */}
//                                 <div className="flex gap-4 mt-4">
//                                     {/* <div className="flex gap-4"> */}
                                     
//                                         <div className="input-field col s6" style={{ width: "50%" }}>
//                                             <span className="active">Sale Price</span>
//                                                <div className="flex gap-4">
//                                                 <input
//                                                     type="text"
//                                                     placeholder="Sale Price"
//                                                     className="w-full outline-none border-b-2 text-gray-900"
//                                                     {...register("Sale_Price")}
//                                                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                                     style={{ marginBottom: "0px"}}
//                                                 />
                                           
//                                             <select
//                                                 {...register("Sale_Price_Type")}
//                                                 className="border-b-2 outline-none text-gray-900 bg-transparent mt-2"
//                                                 style={{ height: "38px", marginBottom: "1px" }}
//                                             >
//                                                 <option value="Without_Tax">Without Tax</option>
//                                                 <option value="With_Tax">With Tax</option>
//                                             </select>
//                                             </div>
//                                         {/* </div> */}
//                                     </div>
//                                     {errors?.Sale_Price && <p className="text-red-500 text-xs mt-1">{errors?.Sale_Price?.message}</p>}

//                                     {/* <div className="flex gap-4"> */}
                                        
//                                         <div className="input-field col s6" style={{ width: "50%" }}>
                                            
//                                                 <span className="active">Disc. On Sale Price</span>
//                                                  <div className="flex gap-2" >
//                                                 <input
//                                                     type="text"
//                                                     placeholder="Discount"
//                                                     className="w-full outline-none border-b-2 text-gray-900"
//                                                     {...register("Discount_On_Sale_Price")}
//                                                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                                     style={{ marginBottom: "0px" }}
//                                                 />
                                            
//                                             <select
//                                                 {...register("Discount_Type_On_Sale_Price")}
//                                                 className="border-b-2 outline-none text-gray-900 bg-transparent mt-2"
//                                                 style={{ height: "38px", marginBottom: "1px" }}
//                                             >
//                                                 <option value="Percentage">Percentage</option>
//                                                 <option value="Amount">Amount</option>
//                                             </select>
//                                             </div>
//                                         {/* </div> */}
//                                     </div>
//                                     {errors?.Discount_On_Sale_Price && (
//                                         <p className="text-red-500 text-xs mt-1">{errors?.Discount_On_Sale_Price?.message}</p>
//                                     )}
//                                 </div>

//                                 {itemType === "Product" && <div className="flex gap-4 mt-4" style={{ width: "50%" }}>
//                                     {/* <p className="font-semibold mb-3">Purchase Price</p> */}
//                                     <div className="input-field col s6 ">
                                       
//                                             <span className="active">Purchase Price</span>
//                                              <div className="flex gap-2" >
//                                             <input
//                                                 type="text"
//                                                 placeholder="Purchase Price"
//                                                 className="w-full outline-none border-b-2 text-gray-900"
//                                                 {...register("Purchase_Price")}
//                                                 onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                                 style={{ marginBottom: "0px" }}
//                                             />
                                        
//                                         <select {...register("Purchase_Price_Type")} className="border-b-2 outline-none text-gray-900 bg-transparent">
//                                             <option value="Without_Tax">Without Tax</option>
//                                             <option value="With_Tax">With Tax</option>
//                                         </select>
//                                         </div>
//                                     </div>
//                                     {errors?.Purchase_Price && <p className="text-red-500 text-xs mt-1">{errors?.Purchase_Price?.message}</p>}
//                                 </div>}

//                             </div>
//                         )}

//                         {/* ══════════ STOCK TAB — unchanged ══════════ */}
//                         {activeTab === "Stock" && (
//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
//                                 <div className="flex flex-col">
//                                     <span className="active">Opening Quantity</span>
//                                     <input
//                                         type="text"
//                                         placeholder="0"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                         {...register("Opening_Quantity")}
//                                         onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                     />
//                                 </div>
//                                 <div className="flex flex-col">
//                                     <span className="active">At Price</span>
//                                     <input
//                                         type="text"
//                                         placeholder="0.00"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                         {...register("At_Price")}
//                                         onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                     />
//                                 </div>
//                                 <div className="flex flex-col">
//                                     <span className="active">As Of Date</span>
//                                     <input
//                                         type="date"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                         defaultValue={new Date().toISOString().slice(0, 10)}
//                                         {...register("As_Of_Date")}
//                                     />
//                                 </div>
//                                 <div className="flex flex-col">
//                                     <span className="active">Min Stock To Maintain</span>
//                                     <input
//                                         type="text"
//                                         placeholder="0"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                         {...register("Min_Stock")}
//                                         onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                                     />
//                                 </div>
//                                 <div className="flex flex-col">
//                                     <span className="active">Location</span>
//                                     <input
//                                         type="text"
//                                         className="w-full outline-none border-b-2 text-gray-900"
//                                         {...register("Location")}
//                                     />
//                                 </div>
//                             </div>
//                         )}

//                         <div className="flex justify-end gap-3 mt-6">
//                             <button
//                                 type="button"
//                                 onClick={onClose}
//                                 className="text-white font-bold py-2 px-4 rounded"
//                                 style={{ backgroundColor: "#94a3b8" }}
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 type="submit"
//                                 disabled={isAddingItem}
//                                 className="text-white font-bold py-2 px-4 rounded"
//                                 style={{ backgroundColor: "#4CA1AF" }}
//                             >
//                                 {isAddingItem ? "Adding..." : "Add Item"}
//                             </button>
//                         </div>
//                     </form>
//                 </div>
//             </div>

//             {showSelectUnitModal && (
//                 <SelectUnitModal
//                     units={itemUnits || []}
//                     primaryUnit={primaryUnit}
//                     secondaryUnit={secondaryUnit}
//                     conversionRate={conversionRate}
//                     initialBase={primaryUnit || ""}
//                     initialSecondary={secondaryUnit || ""}
//                     initialConversionRate={conversionRate || ""}
//                     onClose={() => setShowSelectUnitModal(false)}
//                     onSave={(newUnit) => {
//                         setValue("Primary_Unit", newUnit.baseUnit || null, { shouldValidate: true, shouldDirty: true });
//                         setValue("Secondary_Unit", newUnit.secondaryUnit || null, { shouldValidate: true, shouldDirty: true });
//                         setValue(
//                             "Conversion_Rate",
//                             newUnit.secondaryUnit ? Number(newUnit.conversionRate) : null,
//                             { shouldValidate: true, shouldDirty: true }
//                         );
//                         setShowSelectUnitModal(false);
//                     }}
//                 />
//             )}
//         </>
//     );
// }




//  //     return (
//     //         <>
//     //             <div
//     //                 className="fixed inset-0 z-50 flex  items-center justify-center"
//     //                 style={{
//     //                     backgroundColor: "rgba(39, 19, 19, 0.3)",
//     //                     backdropFilter: "blur(4px)",
//     //                     padding: "1rem",
//     //                     marginTop: "50px",

//     //                 }}
//     //                 onClick={onClose}
//     //             >
//     //                 <div
//     //                     className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6 overflow-y-auto max-h-[90vh]"
//     //                     onClick={(e) => e.stopPropagation()}
//     //                 >
//     //                     <div className="flex justify-between items-center mb-6" style={{ paddingBottom: "10px" }}>
//     //                         <div className="flex flex-col">
//     //                             <h4 className="text-xl font-semibold text-gray-900">Add New Item</h4>
//     //                             <p className="text-gray-500 text-sm">Add new item details</p>
//     //                         </div>
//     //                         <button
//     //                             type="button"
//     //                             style={{ backgroundColor: "transparent" }}
//     //                             onClick={onClose}
//     //                             className="text-gray-500 hover:text-gray-700"
//     //                         >
//     //                             <X size={22} />
//     //                         </button>
//     //                     </div>

//     //                     {/* Tabs */}


//     //                     {/* ── Product / Service toggle ── */}
//     //  <style>{`
//     //   .item-toggle {
//     //     position: relative;
//     //     width: 44px;
//     //     height: 24px;
//     //     background: #4CA1AF;
//     //     border-radius: 999px;
//     //     cursor: pointer;
//     //     transition: background 0.2s;
//     //     flex-shrink: 0;
//     //   }

//     //   .item-toggle::after {
//     //     content: "";
//     //     position: absolute;
//     //     top: 3px;
//     //     left: 3px;
//     //     width: 18px;
//     //     height: 18px;
//     //     background: white;
//     //     border-radius: 50%;
//     //     transition: transform 0.2s;
//     //     box-shadow: 0 1px 3px rgba(0,0,0,.15);
//     //   }

//     //   .item-toggle.on::after {
//     //     transform: translateX(20px);
//     //   }
//     // `}</style>

//     //                     <div className="flex items-center gap-3 mb-4">

//     //                         <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>
//     //                             Product
//     //                         </span>

//     //                         <div
//     //                             className={`item-toggle ${itemType === "Service" ? "on" : ""}`}
//     //                             onClick={() => {
//     //                                 const next =
//     //                                     itemType === "Product"
//     //                                         ? "Service"
//     //                                         : "Product";

//     //                                 setValue("Item_Type", next, {
//     //                                     shouldValidate: true,
//     //                                     shouldDirty: true
//     //                                 });

//     //                                 if (next === "Service" && activeTab === "Stock") {
//     //                                     setActiveTab("Items");
//     //                                 }
//     //                             }}
//     //                         />

//     //                         <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>
//     //                             Service
//     //                         </span>
//     //                     </div>

//     //                     <input type="hidden" {...register("Item_Type")} />

//     //                     <div className="flex gap-6 w-full mb-3">
//     //                         <div className="flex space-x-8">
//     //                             {(itemType === "Service" ? ["Items"] : ["Items", "Stock"]).map((tab) => (
//     //                                 <button
//     //                                     type="button"
//     //                                     key={tab}
//     //                                     onClick={() => setActiveTab(tab)}
//     //                                     style={{
//     //                                         cursor: "pointer",
//     //                                         backgroundColor: "transparent",
//     //                                         border: "none",
//     //                                         outline: "none",
//     //                                         padding: "0.5rem 1rem",
//     //                                         borderBottom: activeTab === tab ? "2px solid #4CA1AF" : "2px solid transparent",
//     //                                         color: activeTab === tab ? "#4CA1AF" : "gray",
//     //                                         fontWeight: activeTab === tab ? "600" : "500",
//     //                                     }}
//     //                                 >
//     //                                     {tab}
//     //                                 </button>
//     //                             ))}
//     //                         </div>
//     //                     </div>

//     //                     <form onSubmit={handleSubmit(onSubmit)}>
//     //                         {activeTab === "Items" && (
//     //                             <div>
//     //                                 <div className="flex gap-4">

//     //                                     <div style={{ width: "50%" }} className="relative mt-3" ref={dropdownRef}>
//     //                                         <span className="active">Category</span>

//     //                                         <input
//     //                                             type="text"
//     //                                             value={search}
//     //                                             onClick={() => setOpen((prev) => !prev)}
//     //                                             onChange={(e) => setSearch(e.target.value)}
//     //                                             placeholder="Search category"
//     //                                             className="w-full outline-none border-b-2 text-gray-900"
//     //                                         />

//     //                                         {open && (
//     //                                             <div className="absolute z-20 flex flex-col mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
//     //                                                 <span
//     //                                                     onClick={() => {
//     //                                                         setShowCategoryModal(true);
//     //                                                         setOpen(false);
//     //                                                     }}
//     //                                                     className="w-full text-left px-3 py-2 text-[#4CA1AF] font-medium hover:bg-gray-100 cursor-pointer"
//     //                                                 >
//     //                                                     + Add Category
//     //                                                 </span>

//     //                                                 {categories
//     //                                                     ?.filter((cat) =>
//     //                                                         cat.Item_Category.toLowerCase().includes(search.toLowerCase())
//     //                                                     )
//     //                                                     .map((cat, i) => (
//     //                                                         <div
//     //                                                             key={i}
//     //                                                             onClick={() => {
//     //                                                                 handleSelect(cat.Item_Category);
//     //                                                                 setSearch(cat.Item_Category);
//     //                                                             }}
//     //                                                             className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
//     //                                                         >
//     //                                                             {cat.Item_Category}
//     //                                                         </div>
//     //                                                     ))}

//     //                                                 {categories?.filter((cat) =>
//     //                                                     cat.Item_Category.toLowerCase().includes(search.toLowerCase())
//     //                                                 ).length === 0 && (
//     //                                                         <p className="px-3 py-2 text-gray-500">No categories found</p>
//     //                                                     )}
//     //                                             </div>
//     //                                         )}

//     //                                         <input type="hidden" {...register("Item_Category")} value={selected || ""} />

//     //                                         {showCategoryModal && (
//     //                                             <div
//     //                                                 style={{
//     //                                                     position: "fixed",
//     //                                                     inset: 0,
//     //                                                     display: "flex",
//     //                                                     alignItems: "center",
//     //                                                     justifyContent: "center",
//     //                                                     backgroundColor: "rgba(0,0,0,0.4)",
//     //                                                     backdropFilter: "blur(4px)",
//     //                                                     zIndex: 60,
//     //                                                 }}
//     //                                                 onClick={() => setShowCategoryModal(false)}
//     //                                             >
//     //                                                 <div
//     //                                                     className="bg-white p-6 rounded-lg shadow-lg w-96 relative"
//     //                                                     onClick={(e) => e.stopPropagation()}
//     //                                                 >
//     //                                                     <button
//     //                                                         type="button"
//     //                                                         style={{ backgroundColor: "transparent" }}
//     //                                                         onClick={() => setShowCategoryModal(false)}
//     //                                                         className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
//     //                                                     >
//     //                                                         ✕
//     //                                                     </button>

//     //                                                     <h4 className="text-lg font-semibold mb-4">Add New Category</h4>
//     //                                                     <input
//     //                                                         type="text"
//     //                                                         value={newCategory}
//     //                                                         onChange={(e) => setNewCategory(e.target.value)}
//     //                                                         className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
//     //                                                         placeholder="Enter category name"
//     //                                                     />
//     //                                                     <div className="flex justify-end gap-3">
//     //                                                         <button
//     //                                                             type="button"
//     //                                                             style={{ backgroundColor: "lightgray" }}
//     //                                                             onClick={() => setShowCategoryModal(false)}
//     //                                                             className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700"
//     //                                                         >
//     //                                                             Cancel
//     //                                                         </button>
//     //                                                         <button
//     //                                                             type="button"
//     //                                                             onClick={handleAddCategory}
//     //                                                             style={{ backgroundColor: "#4CA1AF" }}
//     //                                                             className="px-4 py-2 rounded-md bg-[#4CA1AF] text-white hover:bg-[#5c52d4]"
//     //                                                         >
//     //                                                             Add
//     //                                                         </button>
//     //                                                     </div>
//     //                                                 </div>
//     //                                             </div>
//     //                                         )}
//     //                                     </div>


//     //                                     <div className="input-field col s6" style={{ width: "50%" }}>
//     //                                         <span className="active">
//     //                                             {fieldLabel("Name")}
//     //                                             <span className="text-red-500 font-bold text-lg">&nbsp;*</span>
//     //                                         </span>
//     //                                         <input
//     //                                             type="text"
//     //                                             id="Item_Name"
//     //                                             {...register("Item_Name")}
//     //                                             placeholder=" Item Name"
//     //                                             className="w-full outline-none border-b-2 text-gray-900"
//     //                                         />
//     //                                         {errors?.Item_Name && (
//     //                                             <p className="text-red-500 text-xs mt-1">{errors?.Item_Name?.message}</p>
//     //                                         )}
//     //                                     </div>
//     //                                 </div>

//     //                                 <div className="flex gap-4 mt-4">

//     //                                     <div className="input-field col s6" style={{ width: "50%" }}>

//     //                                         <span className="active">{fieldLabel("HSN Code")}</span>
//     //                                         <input
//     //                                             type="text"
//     //                                             id="Item_HSN"
//     //                                             {...register("Item_HSN")}
//     //                                             placeholder=" Item HSN Code"
//     //                                             className="w-full outline-none border-b-2 text-gray-900"
//     //                                             maxLength={8}
//     //                                             onInput={(e) => {
//     //                                                 e.target.value = e.target.value.replace(/[^0-9]/g, "");
//     //                                             }}
//     //                                         />
//     //                                         {errors?.Item_HSN && (
//     //                                             <p className="text-red-500 text-xs mt-1">{errors?.Item_HSN?.message}</p>
//     //                                         )}
//     //                                     </div>


//     //                                     <div className="input-field col s6" style={{ width: "50%" }}>

//     //                                         <span className="active">{fieldLabel("Unit")}</span>

//     //                                         <div className="mt-2">
//     //                                             <button
//     //                                                 type="button"
//     //                                                 onClick={() => setShowSelectUnitModal(true)}
//     //                                                 className="px-4 py-2 rounded-md border"
//     //                                                 style={{ backgroundColor: "white", borderColor: "#4CA1AF", color: "#4CA1AF" }}
//     //                                             >
//     //                                                 {primaryUnit ? "Change Unit" : "Select Unit"}
//     //                                             </button>

//     //                                             {primaryUnit && (
//     //                                                 <div className="mt-2 text-sm text-gray-600">
//     //                                                     <span>
//     //                                                         Primary: <strong>{primaryUnit}</strong>
//     //                                                     </span>

//     //                                                     {secondaryUnit && (
//     //                                                         <>
//     //                                                             <span className="ml-3">
//     //                                                                 Secondary: <strong>{secondaryUnit}</strong>
//     //                                                             </span>
//     //                                                             <div className="mt-1 text-[#4CA1AF]">
//     //                                                                 1 {primaryUnit} = {conversionRate} {secondaryUnit}
//     //                                                             </div>
//     //                                                         </>
//     //                                                     )}
//     //                                                 </div>
//     //                                             )}
//     //                                         </div>
//     //                                     </div>
//     //                                 </div>

//     //                             </div>
//     //                         )}

//     //                         {activeTab === "Stock" && (
//     //                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
//     //                                 <div className="flex flex-col">
//     //                                     <span className="active">Opening Quantity</span>
//     //                                     <input
//     //                                         type="text"
//     //                                         placeholder="0"
//     //                                         className="w-full outline-none border-b-2 text-gray-900"
//     //                                         {...register("Opening_Quantity")}
//     //                                         onInput={(e) => {
//     //                                             e.target.value = e.target.value.replace(/[^0-9.]/g, "");
//     //                                         }}
//     //                                     />
//     //                                 </div>

//     //                                 <div className="flex flex-col">
//     //                                     <span className="active">At Price</span>
//     //                                     <input
//     //                                         type="text"
//     //                                         placeholder="0.00"
//     //                                         className="w-full outline-none border-b-2 text-gray-900"
//     //                                         {...register("At_Price")}
//     //                                         onInput={(e) => {
//     //                                             e.target.value = e.target.value.replace(/[^0-9.]/g, "");
//     //                                         }}
//     //                                     />
//     //                                 </div>

//     //                                 <div className="flex flex-col">
//     //                                     <span className="active">As Of Date</span>
//     //                                     <input
//     //                                         type="date"
//     //                                         className="w-full outline-none border-b-2 text-gray-900"
//     //                                         defaultValue={new Date().toISOString().slice(0, 10)}
//     //                                         {...register("As_Of_Date")}
//     //                                     />
//     //                                 </div>

//     //                                 <div className="flex flex-col">
//     //                                     <span className="active">Min Stock To Maintain</span>
//     //                                     <input
//     //                                         type="text"
//     //                                         placeholder="0"
//     //                                         className="w-full outline-none border-b-2 text-gray-900"
//     //                                         {...register("Min_Stock")}
//     //                                         onInput={(e) => {
//     //                                             e.target.value = e.target.value.replace(/[^0-9.]/g, "");
//     //                                         }}
//     //                                     />
//     //                                 </div>

//     //                                 <div className="flex flex-col">
//     //                                     <span className="active">Location</span>
//     //                                     <input
//     //                                         type="text"
//     //                                         className="w-full outline-none border-b-2 text-gray-900"
//     //                                         {...register("Location")}
//     //                                     />
//     //                                 </div>
//     //                             </div>
//     //                         )}

//     //                         <div className="flex justify-end gap-3 mt-6">
//     //                             <button
//     //                                 type="button"
//     //                                 onClick={onClose}
//     //                                 className="text-white font-bold py-2 px-4 rounded"
//     //                                 style={{ backgroundColor: "#94a3b8" }}
//     //                             >
//     //                                 Cancel
//     //                             </button>
//     //                             <button
//     //                                 type="submit"
//     //                                 disabled={isAddingItem}
//     //                                 className="text-white font-bold py-2 px-4 rounded"
//     //                                 style={{ backgroundColor: "#4CA1AF" }}
//     //                             >
//     //                                 {isAddingItem ? "Adding..." : "Add Item"}
//     //                             </button>
//     //                         </div>
//     //                     </form>
//     //                 </div>


//     //             </div>
//     //             {showSelectUnitModal && (
//     //                 <SelectUnitModal
//     //                     units={itemUnits || []}
//     //                     primaryUnit={primaryUnit}
//     //                     secondaryUnit={secondaryUnit}
//     //                     conversionRate={conversionRate}
//     //                     initialBase={primaryUnit || ""}
//     //                     initialSecondary={secondaryUnit || ""}
//     //                     initialConversionRate={conversionRate || ""}
//     //                     onClose={() => setShowSelectUnitModal(false)}
//     //                     onSave={(newUnit) => {
//     //                         setValue("Primary_Unit", newUnit.baseUnit || null, {
//     //                             shouldValidate: true,
//     //                             shouldDirty: true,
//     //                         });
//     //                         setValue("Secondary_Unit", newUnit.secondaryUnit || null, {
//     //                             shouldValidate: true,
//     //                             shouldDirty: true,
//     //                         });
//     //                         setValue(
//     //                             "Conversion_Rate",
//     //                             newUnit.secondaryUnit ? Number(newUnit.conversionRate) : null,
//     //                             { shouldValidate: true, shouldDirty: true }
//     //                         );
//     //                         setShowSelectUnitModal(false);
//     //                     }}
//     //                 />
//     //             )}
//     //         </>
//     //     );

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { X, ImagePlus, Trash2 } from "lucide-react";

// import { goldItemEditSchema } from "../../schema/itemFormSchema";
import { itemFormSchema } from "../../schema/itemFormSchema";
import {
  itemApi,
  useAddItemMutation,
  useGetAllCategoriesQuery,
} from "../../redux/api/itemApi";

import { purchaseApi } from "../../redux/api/purchaseApi";
import { saleApi } from "../../redux/api/saleApi";
import AddItemCategoryModal from "./AddItemCategoryModal";

// Compact label height for all fields.
const labelBoxStyle = {
  display: "block",
  height: "20px",
  lineHeight: "20px",
};

export default function AddItemModal({ onClose, onSave }) {
  const dispatch = useDispatch();

  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  const [addItem, { isLoading: isAddingItem }] = useAddItemMutation();

  const { data: categories } = useGetAllCategoriesQuery();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      Item_Name: "",
      Item_Category: "",
      Item_HSN: "",
      Item_Purity: "",
    },
  });

  // Close category dropdown when clicking outside.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Clean up temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Select category.
  const handleSelect = (category) => {
    setSearch(category);

    setValue("Item_Category", category, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setOpen(false);
  };

  // Handle image selection.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WebP images are allowed");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size cannot exceed 5 MB");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  // Remove selected image before submitting.
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit new item.
  const onSubmit = async (values) => {
    try {
      const formData = new FormData();

      formData.append("Item_Name", values.Item_Name.trim());
      formData.append("Item_Category", values.Item_Category.trim());
      formData.append("Item_HSN", values.Item_HSN || "");
      formData.append("Item_Purity", (values.Item_Purity || "").trim().toUpperCase());

      if (selectedImage) {
        formData.append("Item_Image", selectedImage);
      }

      const res = await addItem({
        body: formData,
      }).unwrap();

      toast.success(res?.message || "New Item added successfully!");

      // Refresh item-related data.
      dispatch(
        itemApi.util.invalidateTags([
          { type: "Item", id: "LIST" },
          { type: "ItemsByCategory", id: "LIST" },
          { type: "ItemLedger", id: "LIST" },
          { type: "Item", id: "DROPDOWN" },
        ]),
      );

      dispatch(purchaseApi.util.invalidateTags(["Purchase"]));
      dispatch(saleApi.util.invalidateTags(["Sale"]));

      if (onSave) {
        onSave(res?.item || null);
      }

      reset();
      setSearch("");
      setSelectedImage(null);
      setImagePreview("");

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Failed to add item:", error);

      toast.error(
        error?.data?.message || error?.message || "Failed to add new item",
      );
    }
  };

  return (
    <>
      {/* Main Add Item Modal */}
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center w-full"
        style={{
          backgroundColor: "rgba(39, 19, 19, 0.3)",
          backdropFilter: "blur(4px)",
          padding: "1rem",
        }}
        onClick={onClose}
      >
        <div
          className="bg-white w-full max-w-xl rounded-lg shadow-lg p-4 max-h-[calc(100dvh-2rem)] overflow-y-auto"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4
                className="text-lg font-semibold text-gray-900 leading-tight"
                style={{ margin: 0, marginBottom: "4px" }}
              >
                Add New Item
              </h4>

              <p className="text-gray-500 text-xs" style={{ margin: 0 }}>
                Add new item details
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              style={{ backgroundColor: "transparent", padding: 0 }}
            >
              <X size={20} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
            {/* Row 1: Item Name + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 items-start">
              {/* Item Name */}
              <div className="flex flex-col gap-1">
                <span className="active" style={labelBoxStyle}>
                  Item Name
                  <span
                    className="text-red-500 font-bold text-lg"
                    style={{ lineHeight: 0 }}
                  >
                    &nbsp;*
                  </span>
                </span>

                <input
                  type="text"
                  {...register("Item_Name")}
                  placeholder="Enter item name"
                  className="w-full outline-none border-b-2 text-gray-900"
                />

                {errors.Item_Name && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Item_Name.message}
                  </p>
                )}
              </div>

              {/* Category */}
              <div className="relative flex flex-col gap-1" ref={dropdownRef}>
                <span className="active" style={labelBoxStyle}>
                  Category
                  <span
                    className="text-red-500 font-bold text-lg"
                    style={{ lineHeight: 0 }}
                  >
                    &nbsp;*
                  </span>
                </span>

                <input
                  type="text"
                  value={search}
                  onClick={() => setOpen((previous) => !previous)}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setOpen(true);

                    setValue("Item_Category", "", {
                      shouldValidate: true,
                    });
                  }}
                  placeholder="Search category"
                  className="w-full outline-none border-b-2 text-gray-900"
                />

                <input type="hidden" {...register("Item_Category")} />

                {/* {open && (
                  <div className="absolute z-20 flex flex-col mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-36 overflow-y-auto text-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCategoryModal(true);
                        setOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[#4CA1AF] font-medium hover:bg-gray-100"
                    >
                      + Add Category
                    </button>

                    {(categories || [])
                      .filter((category) =>
                        String(category?.Item_Category || "")
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      )
                      .map((category, index) => (
                        <button
                          type="button"
                          key={category.Item_Category || index}
                          onClick={() => handleSelect(category.Item_Category)}
                          className="text-left px-3 py-1.5 hover:bg-gray-100"
                        >
                          {category.Item_Category}
                        </button>
                      ))}

                    {(categories || []).filter((category) =>
                      String(category?.Item_Category || "")
                        .toLowerCase()
                        .includes(search.toLowerCase()),
                    ).length === 0 && (
                      <p className="px-3 py-1.5 text-gray-500">
                        No categories found
                      </p>
                    )}
                  </div>
                )} */}
                {open && (
  <div 
   className="absolute top-full left-0 z-50  flex flex-col w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
 
    {/* Add Category */}
    <span
      onClick={() => {
        setShowCategoryModal(true);
        setOpen(false);
      }}
      className="w-full text-left px-3 py-2 text-[#4CA1AF] font-medium hover:bg-gray-100 cursor-pointer"
    >
      + Add Category
    </span>

    {/* Existing Categories */}
    {(categories || [])
      .filter((cat) =>
        String(cat?.Item_Category || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .map((cat, i) => (
        <div
          key={cat.Category_Id || i}
          onClick={() => {
            handleSelect(cat.Item_Category);
            setSearch(cat.Item_Category);
          }}
          className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
        >
          {cat.Item_Category}
        </div>
      ))}

    {/* No Categories Found */}
    {(categories || []).filter((cat) =>
      String(cat?.Item_Category || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    ).length === 0 && (
      <p className="px-3 py-2 text-gray-500">
        No categories found
      </p>
    )}
  </div>
)}

                {errors.Item_Category && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Item_Category.message}
                  </p>
                )}
              </div>
            </div>

            {/* Row 2: HSN Code + Item_Purity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 items-start">
              {/* HSN Code */}
              <div className="flex flex-col gap-1">
                <span className="active" style={labelBoxStyle}>
                  HSN Code
                </span>

                <input
                  type="text"
                  {...register("Item_HSN")}
                  placeholder="Enter HSN Code"
                  maxLength={8}
                  className="w-full outline-none border-b-2 text-gray-900"
                  onInput={(event) => {
                    event.target.value = event.target.value.replace(
                      /[^0-9]/g,
                      "",
                    );
                  }}
                />

                {errors.Item_HSN && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Item_HSN.message}
                  </p>
                )}
              </div>

              {/* Item_Purity */}
              <div className="flex flex-col gap-1">
                <span className="active" style={labelBoxStyle}>
                  Item_Purity
                </span>

                <input
                  type="text"
                  {...register("Item_Purity")}
                  placeholder="Enter purity (e.g. 22K)"
                  maxLength={50}
                  className="w-full outline-none border-b-2 text-gray-900"
                  onChange={(event) => {
                    setValue("Item_Purity", event.target.value.toUpperCase(), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                />

                {errors.Item_Purity && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Item_Purity.message}
                  </p>
                )}
              </div>
            </div>

            {/* Item Image */}
            <div className="flex flex-col gap-1">
              <span className="active" style={labelBoxStyle}>
                Item Image
              </span>

              {imagePreview ? (
                <div className="flex items-center gap-3">
                  {/* Image Preview */}
                  <div
                    className="w-44 h-44 shrink-0 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                    title="Click to change image"
                  >
                    <img
                      src={imagePreview}
                      alt="Item preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>

                  {/* Image Actions */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-sm"
                      style={{
                        borderColor: "#4CA1AF",
                        color: "#4CA1AF",
                        backgroundColor: "white",
                      }}
                    >
                      <ImagePlus size={15} />
                      Change
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-300 text-red-600 text-sm"
                      style={{ backgroundColor: "white" }}
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-44 border-2 border-dashed rounded-lg px-3 flex flex-col items-center justify-center gap-1.5 text-gray-500 hover:bg-gray-50"
                  style={{
                    borderColor: "#cbd5e1",
                    backgroundColor: "white",
                  }}
                >
                  <ImagePlus size={28} />

                  <span className="flex flex-col items-center leading-tight">
                    <span className="text-sm font-medium">
                      Click to upload item image
                    </span>

                    <span className="text-xs">
                      JPG, PNG or WebP · Maximum 5 MB
                    </span>
                  </span>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                style={{ display: "none" }}
              />
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-white font-bold py-1.5 px-4 rounded text-sm"
                style={{ backgroundColor: "#94a3b8" }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isAddingItem}
                className="text-white font-bold py-1.5 px-4 rounded text-sm disabled:opacity-60"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                {isAddingItem ? "Adding..." : "Add Item"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Full Add Category Modal */}
      {showCategoryModal && (
        <AddItemCategoryModal
          mode="add"
          onClose={() => setShowCategoryModal(false)}
          onSave={(savedCategory) => {
            const categoryName = savedCategory?.Item_Category || "";
            if (categoryName) {
              handleSelect(categoryName);
              dispatch(itemApi.util.invalidateTags(["Category"]));
            }
            setShowCategoryModal(false);
          }}
        />
      )}
    </>
  );
}
