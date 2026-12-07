// import { zodResolver } from "@hookform/resolvers/zod";
// import { itemFormSchema } from "../../schema/itemFormSchema";
// import { useRef } from "react";
// import { useState } from "react";
// import {
//   itemApi, useAddCategoryMutation, useEditItemMutation, useGetAllCategoriesQuery, useGetAllItemUnitsQuery,
//   useGetEachItemBillAndInvoiceNumbersQuery
// } from "../../redux/api/itemApi";
// import { useForm } from "react-hook-form";
// import { useEffect } from "react";
// import { useDispatch } from "react-redux";
// import { toast } from "react-toastify";
// import { purchaseApi } from "../../redux/api/purchaseApi";
// import { saleApi } from "../../redux/api/saleApi";
// import SelectUnitModal from "./SelectUnitModal";
// import { X } from "lucide-react";
// import { useGetAllSettingsQuery } from "../../redux/api/Settings/settingsApi";
// import { useGetAllTaxesAndGSTSettingsQuery } from "../../redux/api/Settings/taxesAndGSTSettingsApi";




// export default function ItemModal({ itemDetails, editingItem, onClose, onRefreshBills,
//   onRefreshTab }) {
//   const dropdownRef = useRef(null);
//   //const isInitialEditLoad = useRef(true);
//   const dispatch = useDispatch()
//   console.log("editingItem", editingItem);

//   const {
//     register,
//     handleSubmit,
//     setValue,
//     reset,
//     watch,
//     formState: { errors },
//   } = useForm({
//     resolver: zodResolver(itemFormSchema)
//   })


//   const toLocalDateString = (dateString) => {
//     if (!dateString) return "";
//     const date = new Date(dateString);
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   console.log(itemDetails, "itemDetails");
//   const itemType = watch("Item_Type") || "Product";
//   const { data: categories } = useGetAllCategoriesQuery()

//   const [newCategory, setNewCategory] = useState("");
//   const [addCategory] = useAddCategoryMutation();
//   const [search, setSearch] = useState("");
//   const [open, setOpen] = useState(false);
//   const [selected, setSelected] = useState(null);
//   const [showCategoryModal, setShowCategoryModal] = useState(false);
//   // 🔹 renamed to "Pricing" (was "Items") to match AddItemModal's tab naming
//   const [activeTab, setActiveTab] = useState("Pricing");
//   const [eachItemBillAndInvoiceNumbersModalOpen, setEachItemBillAndInvoiceNumbersModalOpen] = useState(false)
//   const [editItem, { isLoading: isEditingItem }] = useEditItemMutation()
//   const [shouldFetchBills, setShouldFetchBills] = useState(false);
//   const [showSelectUnitModal, setShowSelectUnitModal] = useState(false)
//   const { data: itemUnitsFetched } = useGetAllItemUnitsQuery();
//   const { data: settingsData } = useGetAllSettingsQuery();
//   const settings = settingsData?.settings || [];

//   const showMRP =
//     Number(
//       settings.find(
//         (s) => s.setting_key === "show_mrp"
//       )?.setting_value
//     ) === 1;

//   const calculateSalePriceFromMRP =
//     Number(
//       settings.find(
//         (s) =>
//           s.setting_key ===
//           "calculate_sale_price_from_mrp_disc"
//       )?.setting_value
//     ) === 1;

//      const { data: taxesGSTSettingsData } = useGetAllTaxesAndGSTSettingsQuery();
      
//         const taxesGSTSettings =taxesGSTSettingsData?.settings || [];
    
        
//         const enableHSNCode =
//         Number(
//           taxesGSTSettings.find(
//             (s) =>
//               s.setting_key ===
//               "enable_hsn_sac"
//           )?.setting_value
//         ) === 1;

//   const itemUnits = itemUnitsFetched
//   const { data: apiResponse } =
//     useGetEachItemBillAndInvoiceNumbersQuery(itemDetails?.Item_Id, {
//       skip: !shouldFetchBills,
//     });

//   console.log(editingItem, "editingItem")
//   const canEditUnits = itemDetails?.Can_Edit_Units ?? {
//     Primary: true,
//     Secondary: true,
//   };

//   // keep activeTab valid if it becomes "Stock" while itemType flips to Service — same guard as AddItemModal
//   useEffect(() => {
//     if (itemType === "Service" && activeTab === "Stock") {
//       setActiveTab("Pricing");
//     }
//   }, [itemType, activeTab]);

//   useEffect(() => {
//     if (!editingItem) return;
//     if (!itemDetails) return;
//     if (Object.keys(itemDetails).length === 0) return;

//     setSearch(itemDetails.Item_Category);

//     reset({
//       Item_Name: itemDetails.Item_Name,
//       Item_Type: itemDetails.Item_Type || "Product",
//       Item_Code: itemDetails.Item_Code,
//       Item_Description: itemDetails.Item_Description,
//       Item_Category: itemDetails.Item_Category,
//       Item_Unit: itemDetails.Item_Unit,
//       Item_HSN: itemDetails.Item_HSN,
//       Primary_Unit: itemDetails.Primary_Unit,
//       Secondary_Unit: itemDetails.Secondary_Unit,
//       Conversion_Rate: itemDetails.Conversion_Rate,

//       // Pricing — MRP
//       MRP: itemDetails.MRP ?? "",
//       Discount_On_MRP_For_Sale: itemDetails.Discount_On_MRP_For_Sale ?? "",

//       // Sale Price
//       Sale_Price: itemDetails.Sale_Price ?? "",
//       Sale_Price_Type: itemDetails.Sale_Price_Type ?? "Without_Tax",
//       Discount_On_Sale_Price: itemDetails.Discount_On_Sale_Price ?? "",
//       Discount_Type_On_Sale_Price:
//         itemDetails.Discount_Type_On_Sale_Price ?? "Percentage",

//       // Purchase Price
//       Purchase_Price: itemDetails.Purchase_Price ?? "",
//       Purchase_Price_Type:
//         itemDetails.Purchase_Price_Type ?? "Without_Tax",

//       // Stock
//       Opening_Quantity: itemDetails.Opening_Quantity ?? "",
//       At_Price: itemDetails.At_Price ?? "",
//       As_Of_Date: toLocalDateString(itemDetails.As_Of_Date),
//       Min_Stock: itemDetails.Min_Stock ?? "",
//       Location: itemDetails.Location ?? "",
//     });
//   }, [itemDetails, editingItem, reset]);

//   const primaryUnit = watch("Primary_Unit");
//   const secondaryUnit = watch("Secondary_Unit");
//   const conversionRate = watch("Conversion_Rate");

//   console.log(primaryUnit, secondaryUnit, conversionRate);
//   const eachItemBillAndInvoiceNumbers = apiResponse?.billAndInvoiceNumbers || {
//     purchaseDetails: { count: 0, details: [] },
//     saleDetails: { count: 0, details: [] },
//   };

//   const formatConversionRate = (value) =>
//     Number(value).toLocaleString(undefined, {
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 2,
//     });

//   const handleSelect = (cat) => {
//     setSelected(cat);
//     setValue("Item_Category", cat, { shouldValidate: true });
//     setOpen(false);
//   };

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleAddCategory = async () => {
//     if (newCategory.trim() === "") {
//       return
//     }
//     else if (newCategory.trim() !== "") {
//       try {
//         const res = await addCategory({
//           body: { Item_Category: newCategory.trim() },
//         });

//         const data = res?.data || res;

//         if (data?.success) {
//           const addedCat = newCategory.trim();

//           setSelected(addedCat);
//           setValue("Item_Category", addedCat, { shouldValidate: true });
//           setSearch(addedCat);

//           dispatch(itemApi.util.invalidateTags(["Category"]));

//           setShowCategoryModal(false);
//           setNewCategory("");
//           setOpen(false);
//         } else {
//           toast.error(data?.message || "Failed to add category");
//         }
//       } catch (err) {
//         console.error("❌ Error adding category:", err);
//         toast.error("Something went wrong");
//       }
//     }
//   };

//   const formValues = watch();
//   console.log(formValues, "formValues")
//   console.log(errors)

//   // 🔹 auto-calc Sale_Price from MRP + discount, same behavior as AddItemModal
//   //const mrp = watch("MRP");
//   //const discountOnMrp = watch("Discount_On_MRP_For_Sale");
//   // useEffect(() => {
//   //   // Don't recalculate Sale Price when existing item is first loaded
//   //   if (editingItem && isInitialEditLoad.current) {
//   //     isInitialEditLoad.current = false;
//   //     return;
//   //   }

//   //   const mrpNum = Number(mrp);
//   //   const discountNum = Number(discountOnMrp);

//   //   if (mrpNum > 0 && discountNum >= 0) {
//   //     const calculated = mrpNum - (mrpNum * discountNum) / 100;

//   //     setValue("Sale_Price", calculated.toFixed(2), {
//   //       shouldValidate: true,
//   //       shouldDirty: true,
//   //     });
//   //   }
//   // }, [mrp, discountOnMrp, editingItem, setValue]);
//   // useEffect(() => {
//   //   const mrpNum = Number(mrp);
//   //   const discountNum = Number(discountOnMrp);

//   //   if (mrpNum > 0 && discountNum >= 0) {
//   //     const calculated = mrpNum - (mrpNum * discountNum) / 100;
//   //     setValue("Sale_Price", calculated.toFixed(2), { shouldValidate: true, shouldDirty: true });
//   //   }
//   // }, [mrp, discountOnMrp, setValue]);

//   const onSubmit = async () => {
//     console.log("editingItem", editingItem);
//     if (!editingItem) return;
//     const payload = {
//       ...formValues,
//     };

//     if (payload.Item_Type === "Service") {
//       payload.Opening_Quantity = null;
//       payload.At_Price = null;
//       payload.As_Of_Date = null;
//       payload.Min_Stock = null;
//       payload.Location = null;
//     }

//     console.log("EDIT ITEM PAYLOAD:", payload);
//     const oldType = itemDetails.Item_Type;
//     const newType = payload.Item_Type;

//     try {
//       await editItem({
//         body: payload,
//         Item_Id: itemDetails.Item_Id,
//       }).unwrap();

//       await onRefreshBills?.();

//       if (oldType !== newType) {
//         onRefreshTab?.(newType);
//       }
//       toast.success("Item Updated Successfully");

//       setEachItemBillAndInvoiceNumbersModalOpen(false);
//       onClose();

//       dispatch(
//         itemApi.util.invalidateTags([
//           { type: "Item", id: "LIST" },
//           { type: "ItemsByCategory", id: "LIST" },
//           { type: "ItemLedger", id: "LIST" },
//         ])
//       );

//       dispatch(purchaseApi.util.invalidateTags(["Purchase"]));
//       dispatch(saleApi.util.invalidateTags(["Sale"]));
//     } catch (err) {
//       console.error("Failed to update item:", err);

//       toast.error(
//         err?.data?.message ||
//         err?.message ||
//         "Failed to update item"
//       );
//     }
//   };

//   const fieldLabel = (base) => (itemType === "Service" ? `Service ${base}` : `Item ${base}`);

//   return (
//     <>
//       <div
//         className="fixed inset-0 z-50 flex items-center justify-center w-full"
//         style={{
//           backgroundColor: "rgba(39, 19, 19, 0.3)",
//           backdropFilter: "blur(4px)",
//           padding: "1rem",
//           marginTop: "50px",
//         }}
//         onClick={onClose}
//       >
//         <div
//           className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6 overflow-y-auto max-h-[90vh]"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <style>{`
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

//           <div className="flex justify-between items-center mb-6" style={{ paddingBottom: "10px" }}>
//             {/* LEFT SIDE — title + toggle grouped together, matches AddItemModal */}
//             <div className="flex items-center gap-6">
//               <div className="flex flex-col">
//                 <h4 className="text-xl font-semibold text-gray-900">Edit Item</h4>
//                 <p className="text-gray-500 text-sm">Edit item details</p>
//               </div>

//               <div className="flex items-center gap-3">
//                 <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Product</span>
//                 <div
//                   className={`item-toggle ${itemType === "Service" ? "on" : ""}`}
//                   onClick={() => {
//                     const next = itemType === "Product" ? "Service" : "Product";
//                     setValue("Item_Type", next, { shouldValidate: true, shouldDirty: true });
//                     if (next === "Service" && activeTab === "Stock") {
//                       setActiveTab("Pricing");
//                     }
//                   }}
//                 />
//                 <span className="text-sm font-medium" style={{ color: "#4CA1AF" }}>Service</span>
//               </div>
//             </div>

//             {/* RIGHT SIDE — close button only */}
//             <button
//               type="button"
//               style={{ backgroundColor: "transparent" }}
//               onClick={onClose}
//               className="text-gray-500 hover:text-gray-700"
//             >
//               <X size={22} />
//             </button>
//           </div>

//           <input type="hidden" {...register("Item_Type")} />

//           <form onSubmit={handleSubmit(onSubmit)}>

//             {/* ══════════ ALWAYS VISIBLE — Category / Item Name row ══════════ */}
//             <div className="flex gap-4">
//               <div style={{ width: "50%" }} className="relative " ref={dropdownRef}>
//                 <span className="active">Category</span>
//                 <input
//                   type="text"
//                   value={search}
//                   onClick={() => setOpen((prev) => !prev)}
//                   onChange={(e) => setSearch(e.target.value)}
//                   placeholder="Search category"
//                   className="w-full outline-none border-b-2 text-gray-900"
//                 />
//                 {open && (
//                   <div className="absolute z-20 flex flex-col mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
//                     <span
//                       onClick={() => { setShowCategoryModal(true); setOpen(false); }}
//                       className="w-full text-left px-3 py-2 text-[#4CA1AF] font-medium hover:bg-gray-100 cursor-pointer"
//                     >
//                       + Add Category
//                     </span>
//                     {(categories || [])
//                       ?.filter((cat) => cat.Item_Category.toLowerCase().includes(search.toLowerCase()))
//                       .map((cat, i) => (
//                         <div
//                           key={i}
//                           onClick={() => { handleSelect(cat.Item_Category); setSearch(cat.Item_Category); }}
//                           className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
//                         >
//                           {cat.Item_Category}
//                         </div>
//                       ))}
//                     {/* {categories?.filter((cat) => cat.Item_Category.toLowerCase().includes(search.toLowerCase())).length === 0 */}
//                     {(categories || []).filter((cat) => String(cat?.Item_Category ?? "").toLowerCase()
//                       .includes(String(search ?? "").toLowerCase())
//                     ).length === 0
//                       && (
//                         <p className="px-3 py-2 text-gray-500">No categories found</p>
//                       )}
//                   </div>
//                 )}
//                 <input type="hidden" {...register("Item_Category")} value={selected || ""} />

//                 {showCategoryModal && (
//                   <div
//                     style={{
//                       position: "fixed", inset: 0, display: "flex", alignItems: "center",
//                       justifyContent: "center", backgroundColor: "rgba(0,0,0,0.4)",
//                       backdropFilter: "blur(4px)", zIndex: 60,
//                     }}
//                     onClick={() => setShowCategoryModal(false)}
//                   >
//                     <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative" onClick={(e) => e.stopPropagation()}>
//                       <button type="button" style={{ backgroundColor: "transparent" }} onClick={() => setShowCategoryModal(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">✕</button>
//                       <h4 className="text-lg font-semibold mb-4">Add New Category</h4>
//                       <input
//                         type="text"
//                         value={newCategory}
//                         onChange={(e) => setNewCategory(e.target.value)}
//                         className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
//                         placeholder="Enter category name"
//                         style={{ marginBottom: "0px" }}
//                       />
//                       <div className="flex justify-end gap-3">
//                         <button type="button" style={{ backgroundColor: "lightgray" }} onClick={() => setShowCategoryModal(false)} className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
//                         <button type="button" onClick={handleAddCategory} style={{ backgroundColor: "#4CA1AF" }} className="px-4 py-2 rounded-md bg-[#4CA1AF] text-white hover:bg-[#5c52d4]">Add</button>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="input-field col s6" style={{ width: "50%", marginTop: "0px" }}>
//                 <span className="active">
//                   {fieldLabel("Name")}
//                   <span className="text-red-500 font-bold text-lg">&nbsp;*</span>
//                 </span>
//                 <input
//                   type="text"
//                   id="Item_Name"
//                   {...register("Item_Name")}
//                   placeholder=" Item Name"
//                   className="w-full outline-none border-b-2 text-gray-900"
//                   style={{ marginBottom: "0px" }}
//                 />
//                 {errors?.Item_Name && (
//                   <p className="text-red-500 text-xs mt-1">{errors?.Item_Name?.message}</p>
//                 )}
//               </div>
//             </div>

//             {/* ══════════ ALWAYS VISIBLE — Item Code / HSN / Unit row ══════════ */}
//             <div className="flex gap-4 mt-4">
//               <div className="input-field col s6" style={{ width: "50%" }}>
//                 <span className="active">Item Code</span>
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="text"
//                     id="Item_Code"
//                     {...register("Item_Code")}
//                     placeholder="Item Code"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                   />
//                 </div>
//                 {errors?.Item_Code && (
//                   <p className="text-red-500 text-xs mt-1">{errors?.Item_Code?.message}</p>
//                 )}
//               </div>

//               {enableHSNCode && (<div className="input-field col s6" style={{ width: "50%" }}>
//                 <span className="active">{fieldLabel("HSN Code")}</span>
//                 <input
//                   type="text"
//                   id="Item_HSN"
//                   {...register("Item_HSN")}
//                   placeholder=" Item HSN Code"
//                   className="w-full outline-none border-b-2 text-gray-900"
//                   maxLength={8}
//                   onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ""); }}
//                   style={{ marginBottom: "0px" }}
//                 />
//                 {errors?.Item_HSN && (
//                   <p className="text-red-500 text-xs mt-1">{errors?.Item_HSN?.message}</p>
//                 )}
//               </div>)}

//               <div className="input-field col s6" style={{ width: "50%" }}>
//                 <span className="active">{fieldLabel("Unit")}</span>
//                 <div className="mt-2">
//                   {!primaryUnit && canEditUnits.Primary && (
//                     <button
//                       type="button"
//                       onClick={() => setShowSelectUnitModal(true)}
//                       className="px-4 py-2 rounded-md border"
//                       style={{ backgroundColor: "white", borderColor: "#4CA1AF", color: "#4CA1AF" }}
//                     >
//                       Select Unit
//                     </button>
//                   )}

//                   {primaryUnit && (
//                     <>
//                       <div className="text-sm text-gray-600">
//                         <span>Primary: <strong>{primaryUnit.toUpperCase()}</strong></span>
//                         {secondaryUnit && (
//                           <>
//                             <span className="ml-3">Secondary: <strong>{secondaryUnit.toUpperCase()}</strong></span>
//                             <div className="mt-1 text-[#4CA1AF]">
//                               1 {primaryUnit.toUpperCase()} = {formatConversionRate(conversionRate)} {secondaryUnit.toUpperCase()}
//                             </div>
//                           </>
//                         )}
//                       </div>

//                       {canEditUnits.Secondary && (
//                         <button
//                           type="button"
//                           onClick={() => setShowSelectUnitModal(true)}
//                           className="mt-2 px-4 py-2 rounded-md border"
//                           style={{ backgroundColor: "white", borderColor: "#4CA1AF", color: "#4CA1AF" }}
//                         >
//                           {secondaryUnit ? "Edit Unit" : "Add Secondary Unit"}
//                         </button>
//                       )}
//                     </>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* ══════════ TABS ══════════ */}
//             <div className="flex gap-6 w-full mt-6 mb-3">
//               <div className="flex space-x-8">
//                 {(itemType === "Service" ? ["Pricing"] : ["Pricing", "Stock"]).map((tab) => (
//                   <button
//                     type="button"
//                     key={tab}
//                     onClick={() => setActiveTab(tab)}
//                     style={{
//                       cursor: "pointer",
//                       backgroundColor: "transparent",
//                       border: "none",
//                       outline: "none",
//                       padding: "0.5rem 1rem",
//                       borderBottom: activeTab === tab ? "2px solid #4CA1AF" : "2px solid transparent",
//                       color: activeTab === tab ? "#4CA1AF" : "gray",
//                       fontWeight: activeTab === tab ? "600" : "500",
//                     }}
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* ══════════ PRICING TAB — was completely missing before, now matches AddItemModal ══════════ */}
//             {activeTab === "Pricing" && (
//               <div className="mt-2">
//                 <div className="flex gap-4">
//                   {showMRP && (<div className="input-field col s6" style={{ width: "50%" }}>
//                     <span className="active">MRP</span>
//                     <input
//                       type="text"
//                       placeholder="MRP"
//                       className="w-full outline-none border-b-2 text-gray-900"
//                       {...register("MRP")}
//                       onChange={(e) => {
//                         const value = e.target.value.replace(/[^0-9.]/g, "");

//                         setValue("MRP", value, {
//                           shouldValidate: true,
//                           shouldDirty: true,
//                         });
//                         if (!calculateSalePriceFromMRP) return;
//                         const mrpNum = Number(value);
//                         const discountNum = Number(
//                           watch("Discount_On_MRP_For_Sale")
//                         );

//                         if (mrpNum > 0 && discountNum >= 0) {
//                           const calculated =
//                             mrpNum - (mrpNum * discountNum) / 100;

//                           setValue("Sale_Price", calculated.toFixed(2), {
//                             shouldValidate: true,
//                             shouldDirty: true,
//                           });
//                         }
//                       }}
//                       //onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                       style={{ marginBottom: "0px" }}
//                     />
//                     {errors?.MRP && <p className="text-red-500 text-xs mt-1">{errors?.MRP?.message}</p>}
//                   </div>)}
//                   {showMRP && calculateSalePriceFromMRP && (<div className="input-field col s6" style={{ width: "50%" }}>
//                     <span className="active">Disc. On MRP For Sale (%)</span>
//                     <input
//                       type="text"
//                       placeholder="Discount %"
//                       className="w-full outline-none border-b-2 text-gray-900"
//                       {...register("Discount_On_MRP_For_Sale")}
//                       onChange={(e) => {
//                         const value = e.target.value.replace(/[^0-9.]/g, "");

//                         setValue("Discount_On_MRP_For_Sale", value, {
//                           shouldValidate: true,
//                           shouldDirty: true,
//                         });

//                         // If setting is OFF, do NOT calculate Sale Price
//                         if (!calculateSalePriceFromMRP) return;

//                         const mrpNum = Number(watch("MRP"));
//                         const discountNum = Number(value);

//                         if (mrpNum > 0 && discountNum >= 0) {
//                           const calculated =
//                             mrpNum - (mrpNum * discountNum) / 100;

//                           setValue("Sale_Price", calculated.toFixed(2), {
//                             shouldValidate: true,
//                             shouldDirty: true,
//                           });
//                         }
//                       }}
//                       // onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                       style={{ marginBottom: "0px" }}
//                     />
//                     {errors?.Discount_On_MRP_For_Sale && (
//                       <p className="text-red-500 text-xs mt-1">{errors?.Discount_On_MRP_For_Sale?.message}</p>
//                     )}
//                   </div>)}
//                 </div>

//                 <div className="flex gap-4 mt-4">
//                   <div className="input-field col s6" style={{ width: "50%" }}>
//                     <span className="active">Sale Price</span>
//                     <div className="flex gap-4">
//                       <input
//                         type="text"
//                         placeholder="Sale Price"
//                         className="w-full outline-none border-b-2 text-gray-900"
//                         {...register("Sale_Price")}
//                         onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                         style={{ marginBottom: "0px" }}
//                       />
//                       <select
//                         {...register("Sale_Price_Type")}
//                         className="border-b-2 outline-none text-gray-900 bg-transparent mt-2"
//                         style={{ height: "38px", marginBottom: "1px" }}
//                       >
//                         <option value="Without_Tax">Without Tax</option>
//                         <option value="With_Tax">With Tax</option>
//                       </select>
//                     </div>
//                     {errors?.Sale_Price && <p className="text-red-500 text-xs mt-1">{errors?.Sale_Price?.message}</p>}
//                   </div>

//                   <div className="input-field col s6" style={{ width: "50%" }}>
//                     <span className="active">Disc. On Sale Price</span>
//                     <div className="flex gap-2">
//                       <input
//                         type="text"
//                         placeholder="Discount"
//                         className="w-full outline-none border-b-2 text-gray-900"
//                         {...register("Discount_On_Sale_Price")}
//                         onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                         style={{ marginBottom: "0px" }}
//                       />
//                       <select
//                         {...register("Discount_Type_On_Sale_Price")}
//                         className="border-b-2 outline-none text-gray-900 bg-transparent mt-2"
//                         style={{ height: "38px", marginBottom: "1px" }}
//                       >
//                         <option value="Percentage">Percentage</option>
//                         <option value="Amount">Amount</option>
//                       </select>
//                     </div>
//                     {errors?.Discount_On_Sale_Price && (
//                       <p className="text-red-500 text-xs mt-1">{errors?.Discount_On_Sale_Price?.message}</p>
//                     )}
//                   </div>
//                 </div>

//                 {itemType === "Product" && (
//                   <div className="flex gap-4 mt-4" style={{ width: "50%" }}>
//                     <div className="input-field col s6">
//                       <span className="active">Purchase Price</span>
//                       <div className="flex gap-2">
//                         <input
//                           type="text"
//                           placeholder="Purchase Price"
//                           className="w-full outline-none border-b-2 text-gray-900"
//                           {...register("Purchase_Price")}
//                           onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }}
//                           style={{ marginBottom: "0px" }}
//                         />
//                         <select {...register("Purchase_Price_Type")} className="border-b-2 outline-none text-gray-900 bg-transparent">
//                           <option value="Without_Tax">Without Tax</option>
//                           <option value="With_Tax">With Tax</option>
//                         </select>
//                       </div>
//                     </div>
//                     {errors?.Purchase_Price && <p className="text-red-500 text-xs mt-1">{errors?.Purchase_Price?.message}</p>}
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* ══════════ STOCK TAB — unchanged ══════════ */}
//             {activeTab === "Stock" && (
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
//                 <div className="flex flex-col">
//                   <span className="active">Opening Quantity</span>
//                   <input type="text" placeholder="0"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                     {...register("Opening_Quantity")}
//                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }} />
//                 </div>

//                 <div className="flex flex-col">
//                   <span className="active">At Price</span>
//                   <input type="text" placeholder="0.00"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                     {...register("At_Price")}
//                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }} />
//                 </div>

//                 <div className="flex flex-col">
//                   <span className="active">As Of Date</span>
//                   <input type="date"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                     {...register("As_Of_Date")} />
//                 </div>

//                 <div className="flex flex-col">
//                   <span className="active">Min Stock To Maintain</span>
//                   <input type="text" placeholder="0"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                     {...register("Min_Stock")}
//                     onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9.]/g, ""); }} />
//                 </div>

//                 <div className="flex flex-col">
//                   <span className="active">Location</span>
//                   <input type="text"
//                     className="w-full outline-none border-b-2 text-gray-900"
//                     {...register("Location")} />
//                 </div>
//               </div>
//             )}

//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="text-white font-bold py-2 px-4 rounded"
//                 style={{ backgroundColor: "#94a3b8" }}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={formValues.errorCount > 0 || isEditingItem}
//                 className="text-white font-bold py-2 px-4 rounded"
//                 style={{ backgroundColor: "#4CA1AF" }}
//               >
//                 {isEditingItem ? "Saving..." : "Save"}
//               </button>
//             </div>
//           </form>
//         </div>

//         {eachItemBillAndInvoiceNumbersModalOpen && (
//           <div
//             className="fixed inset-0 
//     flex items-center justify-center 
//     bg-white z-50 bg-opacity-50 "
//           >
//             <div
//               className="bg-white w-full max-w-2xl rounded-lg shadow-lg 
//                  p-6 overflow-y-auto"
//               style={{ maxHeight: "85vh" }}
//             >
//               <h3 className="text-xl font-semibold text-center text-[#4CA1AF] mb-4">
//                 Associated Bill & Invoice Numbers
//               </h3>

//               <div className="grid grid-cols-2 gap-6">
//                 <div>
//                   <h4
//                     className="text-lg font-semibold mb-2"
//                     style={{ color: "red" }}
//                   >
//                     🧾 Purchase Bills (
//                     {eachItemBillAndInvoiceNumbers?.purchaseDetails?.count || 0})
//                   </h4>

//                   <div
//                     className="border p-3 rounded-md bg-gray-50 overflow-y-auto"
//                     style={{ maxHeight: "230px" }}
//                   >
//                     {eachItemBillAndInvoiceNumbers?.purchaseDetails?.details?.length > 0 ? (
//                       eachItemBillAndInvoiceNumbers.purchaseDetails.details.map((bill, index) => (
//                         <div key={index} className="border-b py-2 flex flex-col">
//                           <p className="font-medium text-gray-900">
//                             Bill No: {bill.Bill_Number}
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             Date: {new Date(bill.Bill_Date).toLocaleDateString("en-IN")}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <p className="text-gray-500 text-center">No Purchase Bills</p>
//                     )}
//                   </div>
//                 </div>

//                 <div>
//                   <h4
//                     className="text-lg font-semibold mb-2"
//                     style={{ color: "green" }}
//                   >
//                     📄 Sale Invoices (
//                     {eachItemBillAndInvoiceNumbers?.saleDetails?.count || 0})
//                   </h4>

//                   <div
//                     className="border p-3 rounded-md bg-gray-50 overflow-y-auto"
//                     style={{ maxHeight: "230px" }}
//                   >
//                     {eachItemBillAndInvoiceNumbers?.saleDetails?.details?.length > 0 ? (
//                       eachItemBillAndInvoiceNumbers.saleDetails.details.map((invoice, index) => (
//                         <div key={index} className="border-b py-2 flex flex-col">
//                           <p className="font-medium text-gray-900">
//                             Invoice No: {invoice.Invoice_Number}
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             Date: {new Date(invoice.Invoice_Date).toLocaleDateString("en-IN")}
//                           </p>
//                         </div>
//                       ))
//                     ) : (
//                       <p className="text-gray-500 text-center">No Sale Invoices</p>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-6">
//                 <p className="text-lg font-semibold text-center text-[#4CA1AF] mb-3">
//                   All above purchase and sales bills will be affected
//                 </p>
//                 <p style={{ color: "red" }}
//                   className="text-lg font-semibold text-center  mb-3">
//                   Are you sure you want to update this item?
//                 </p>

//                 <div className="flex justify-center gap-4">
//                   <button
//                     type="button"
//                     className="px-5 py-2 rounded-md bg-[#4CA1AF] text-white hover:bg-[#3b8c98]"
//                   >
//                     {isEditingItem ? "Saving..." : "OK"}
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => setEachItemBillAndInvoiceNumbersModalOpen(false)}
//                     className="px-5 py-2 rounded-md bg-gray-300 hover:bg-gray-400 text-gray-700"
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {showSelectUnitModal && (
//         <SelectUnitModal
//           units={itemUnits || []}
//           primaryUnit={primaryUnit}
//           secondaryUnit={secondaryUnit}
//           conversionRate={conversionRate}
//           conversionHistory={itemDetails?.unitConversions || []}
//           Item_Id={itemDetails?.Item_Id}
//           initialBase={primaryUnit || ""}
//           initialSecondary={secondaryUnit || ""}
//           initialConversionRate={conversionRate || ""}
//           onClose={() => {
//             setShowSelectUnitModal(false);
//           }}
//           onSave={(newUnit) => {
//             console.log("Selected unit configuration:", newUnit);

//             setValue("Primary_Unit", newUnit.baseUnit || null, {
//               shouldValidate: true,
//               shouldDirty: true,
//             });

//             setValue("Secondary_Unit", newUnit.secondaryUnit || null, {
//               shouldValidate: true,
//               shouldDirty: true,
//             });

//             setValue(
//               "Conversion_Rate",
//               newUnit.secondaryUnit ? Number(newUnit.conversionRate) : null,
//               {
//                 shouldValidate: true,
//                 shouldDirty: true,
//               }
//             );

//             setShowSelectUnitModal(false);
//           }}
//         />
//       )}
//     </>
//   );
// }


import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { purchaseApi } from "../../redux/api/purchaseApi";
import { saleApi } from "../../redux/api/saleApi";

//import { goldItemEditSchema } from "../../schema/itemFormSchema";
import { itemFormSchema } from "../../schema/itemFormSchema";
import {
  itemApi,
  useAddCategoryMutation,
  useEditItemMutation,
  useGetAllCategoriesQuery,
} from "../../redux/api/itemApi";

const ITEM_IMAGE_BASE_URL = "http://localhost:4000";

// Same fixed-height label box used in AddItemModal.
const labelBoxStyle = {
  display: "block",
  height: "20px",
  lineHeight: "20px",
};

export default function ItemModal({ itemDetails, editingItem, onClose }) {
  const dispatch = useDispatch();
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  const [editItem, { isLoading: isEditingItem }] = useEditItemMutation();

  const [addCategory] = useAddCategoryMutation();
  const { data: categories } = useGetAllCategoriesQuery();

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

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
      Purity: "",
    },
  });

  // Load the existing item details when the modal opens.
  useEffect(() => {
    if (!editingItem || !itemDetails) return;

    const category = itemDetails.Item_Category || "";

    reset({
      Item_Name: itemDetails.Item_Name || "",
      Item_Category: category,
      Item_HSN: itemDetails.Item_HSN || "",
      Purity: itemDetails.Purity || "",
    });

    setSearch(category);
    setSelected(category);

    setSelectedImage(null);
    setRemoveExistingImage(false);

    setImagePreview(
      itemDetails.Item_Image
        ? `${ITEM_IMAGE_BASE_URL}${itemDetails.Item_Image}`
        : "",
    );
  }, [itemDetails, editingItem, reset]);

  // Clean up temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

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

  const handleSelect = (category) => {
    setSelected(category);
    setSearch(category);

    setValue("Item_Category", category, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setOpen(false);
  };

  const handleAddCategory = async () => {
    const categoryName = newCategory.trim();

    if (!categoryName) {
      toast.error("Please enter a category name");
      return;
    }

    try {
      const response = await addCategory({
        body: {
          Item_Category: categoryName,
        },
      }).unwrap();

      if (response?.success === false) {
        toast.error(response?.message || "Failed to add category");
        return;
      }

      handleSelect(categoryName);

      dispatch(itemApi.util.invalidateTags(["Category"]));

      setShowCategoryModal(false);
      setNewCategory("");
      toast.success("Category added successfully");
    } catch (error) {
      console.error("Failed to add category:", error);

      toast.error(error?.data?.message || "Failed to add category");
    }
  };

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
    setRemoveExistingImage(false);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    // Tell the existing backend controller to remove the old image.
    setRemoveExistingImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values) => {
    if (!editingItem || !itemDetails?.Item_Id) return;

    try {
      const formData = new FormData();

      formData.append("Item_Name", values.Item_Name.trim());
      formData.append("Item_Category", values.Item_Category.trim());
      formData.append("Item_HSN", values.Item_HSN || "");
      formData.append("Purity", (values.Purity || "").trim().toUpperCase());

      if (selectedImage) {
        formData.append("Item_Image", selectedImage);
      }

      if (removeExistingImage) {
        formData.append("Remove_Item_Image", "true");
      }

      await editItem({
        body: formData,
        Item_Id: itemDetails.Item_Id,
      }).unwrap();

      toast.success("Item Updated Successfully");

      dispatch(
        itemApi.util.invalidateTags([
          { type: "Item", id: "LIST" },
          { type: "ItemsByCategory", id: "LIST" },
          { type: "ItemLedger", id: "LIST" },
          { type: "Item", id: "DROPDOWN" },
        ]),
      );

      // Refresh purchase and sales data.
      dispatch(purchaseApi.util.invalidateTags(["Purchase"]));
      dispatch(saleApi.util.invalidateTags(["Sale"]));

      onClose();
    } catch (error) {
      console.error("Failed to update item:", error);

      toast.error(
        error?.data?.message || error?.message || "Failed to update item",
      );
    }
  };

  return (
    <>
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
                Edit Item
              </h4>

              <p className="text-gray-500 text-xs" style={{ margin: 0 }}>
                Update item details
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
                    setValue("Item_Category", "", { shouldValidate: true });
                    setSelected("");
                  }}
                  placeholder="Search category"
                  className="w-full outline-none border-b-2 text-gray-900"
                />

                <input type="hidden" {...register("Item_Category")} />

                {open && (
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
                )}

                {errors.Item_Category && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Item_Category.message}
                  </p>
                )}
              </div>
            </div>

            {/* Row 2: HSN Code + Purity */}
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

              {/* Purity */}
              <div className="flex flex-col gap-1">
                <span className="active" style={labelBoxStyle}>
                  Purity
                </span>

                <input
                  type="text"
                  {...register("Purity")}
                  placeholder="Enter purity (e.g. 22K)"
                  maxLength={50}
                  className="w-full outline-none border-b-2 text-gray-900"
                  onChange={(event) => {
                    setValue("Purity", event.target.value.toUpperCase(), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                />

                {errors.Purity && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.Purity.message}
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
                disabled={isEditingItem}
                className="text-white font-bold py-1.5 px-4 rounded text-sm disabled:opacity-60"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                {isEditingItem ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center"
          style={{
            backgroundColor: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setShowCategoryModal(false)}
        >
          <div
            className="bg-white p-6 rounded-lg shadow-lg w-96 relative"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowCategoryModal(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              style={{ backgroundColor: "transparent" }}
            >
              <X size={20} />
            </button>

            <h4 className="text-lg font-semibold mb-4">Add New Category</h4>

            <input
              type="text"
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
              placeholder="Enter category name"
            />

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700"
                style={{ backgroundColor: "lightgray" }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAddCategory}
                className="px-4 py-2 rounded-md text-white"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
