
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { partyApi, useGetAllPartiesCursorQuery } from "../../redux/api/partyAPi";
import {
  itemApi, useAddCategoryMutation, useGetAllCategoriesQuery,
  useGetItemsForDropdownQuery, useLazyGetItemByNameQuery
} from "../../redux/api/itemApi";
import { useRef } from "react";
import { useEffect } from "react";


import { toast } from "react-toastify";

import { useDispatch } from "react-redux";
import { saleApi, useAddSaleMutation, useLazyGetLatestInvoiceNumberQuery } from "../../redux/api/saleApi";
import { saleFormSchema } from "../../schema/saleFormSchema";

import PartyAddModal from "../../components/Modal/PartyAddModal";

import { useGetAllItemUnitsQuery } from "../../redux/api/itemApi";
import AddUnitModal from "../../components/Modal/AddUnitModal";
import { cashInHandApi } from "../../redux/api/cashInHandApi";
import { bankAccountApi, useGetAllBankAccountsQuery } from "../../redux/api/bankAccountApi";


import { ScanLine, Trash2 } from "lucide-react";
import { termsConditionsApi, useGetAllTermsQuery } from "../../redux/api/termsConditionsApi";
import TermsAndConditionsSelector from "../../components/TermsAndConditionSelector";
import AddItemModal from "../../components/Modal/AddItemModal";
import PaymentTypeSelect from "../../components/PaymentTypeSelect";
import BankAccountModal from "../../components/Modal/BankAccountModal";

import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback } from "react";

import { useGetAllTaxesAndGSTSettingsQuery } from "../../redux/api/Settings/taxesAndGSTSettingsApi";
import { useGetAllTransactionsSettingsQuery, useGetTransactionPrefixesByTypeQuery } from "../../redux/api/Settings/transactionsSettingApi";

import VirtualPartyScrollList from "../../components/VirtualPartyScrollList";
import { reportApi } from "../../redux/api/reportApi";
function ItemDropdownVirtualized({

  items,
  isDropdownFetching,
  loadMoreItems,
  scrollRef,
  onAddItemClick,
  onSelectItem,
  //onStockWarning,   // 👈 add
}) {
  const ROW_HEIGHT = 44; // px — adjust to match your actual row's rendered height

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12, // renders a few extra rows above/below viewport so fast scrolling never shows blank gaps
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  // 🔹 fetch-more trigger — fires when the virtualizer's last rendered
  //    item gets within ~15 rows of the end of currently-loaded data.
  //    Runs through the virtualizer's own render cycle, not raw scroll
  //    events, so it's naturally throttled (no manual RAF guard needed).
  useEffect(() => {
    const lastItem = virtualItems[virtualItems.length - 1];
    if (!lastItem) return;

    if (lastItem.index >= items.length - 15 && !isDropdownFetching) {
      loadMoreItems();
    }
  }, [virtualItems, items.length, isDropdownFetching, loadMoreItems]);

  return (
    <div
      style={{ width: "45rem" }}
      className="absolute z-20 w-full bg-white border border-gray-300 rounded-md shadow-lg"
    >
      {/* Add Item — stays a normal sticky element, outside the virtual scroll area */}
      <div
        onMouseDown={(e) => {
          e.preventDefault();
          onAddItemClick();
        }}
        className="flex items-center gap-1.5 px-3 py-2 cursor-pointer"
        style={{
          borderBottom: "1px solid #e5e7eb",
          color: "#4CA1AF",
          fontWeight: 600,
          fontSize: 13,
          backgroundColor: "#fff",
        }}
      >
        <span style={{ fontSize: 17, lineHeight: 1 }}>⊕</span>
        Add Item
      </div>

      {/* Column header row — static, matches the old <thead> */}
      <div
        className="grid text-xs font-semibold bg-gray-100 border-b"
        style={{ gridTemplateColumns: "10% 40% 20% 20% 10%", }}
      >
        <div className="px-3 py-2">SL.NO</div>
        <div className="px-3 py-2">ITEM NAME</div>
        <div className="px-3 py-2">SALE PRICE</div>
        <div className="px-3 py-2">PURCHASE PRICE</div>
        <div className="px-3 py-2">STOCK</div>
      </div>


      {/* 🔹 Scroll viewport — fixed height, this is what the virtualizer measures against */}
      <div
        ref={(el) => (scrollRef.current = el)}
        className="item-dropdown-scroll"
        style={{
          height: Math.min(
            items.length * ROW_HEIGHT,
            240
          ),
          //height: 240, // ≈ your old max-h-60 (60 * 4px = 240px)
          overflowY: "auto",
          position: "relative",
        }}
      >
        {items.length === 0 && !isDropdownFetching ? (
          <div className="px-3 py-2 text-gray-400 text-center">No Item found</div>
        ) : (
          // 🔹 THE key virtualization trick: a spacer div sized to the FULL
          //    (unrendered) list height, so the scrollbar behaves correctly —
          //    then only the visible rows are absolutely positioned inside it.
          <div style={{ height: rowVirtualizer.getTotalSize(), width: "100%", position: "relative" }}>
            {virtualItems.map((virtualRow) => {
              const it = items[virtualRow.index];
              if (!it) return null;

              return (
                <div
                  key={virtualRow.key}
                  // onClick={() => {
                  //   // if (
                  //   //   it.Stock_Quantity <= 0 &&
                  //   //   it.Item_Type !== "Service"
                  //   // ) {
                  //   //   onStockWarning(it);
                  //   //   return;
                  //   // }

                  //   //onSelectItem(it, virtualRow.index);
                  // }}
                  onClick={() => onSelectItem(it, virtualRow.index)}
                  className="grid hover:bg-gray-100 cursor-pointer  text-sm"
                  style={{
                    gridTemplateColumns: "10% 40% 20% 20% 10%",
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                    alignItems: "center",
                  }}
                >
                  <div className="px-3">{virtualRow.index + 1}</div>

                  <div className="px-3 truncate">
                    {it.Item_Name}{" "}
                    {it.Item_Code && (
                      <span style={{ color: "#9ca3af", fontWeight: 400 }}>({it.Item_Code})</span>
                    )}
                  </div>

                  <div className="px-3 text-gray-600">{it.Sale_Price || 0}</div>

                  <div className="px-3 text-gray-600">
                    {it.Item_Type === "Service" ? "" : it.Purchase_Price ?? 0}
                  </div>

                  <div
                    className="px-3"
                    style={{
                      color: it.Stock_Quantity <= 0 ? "red" : "limegreen",
                      fontWeight: 500,
                    }}
                  >
                    {it.Item_Type === "Service" ? "" : `${it.Stock_Quantity ?? 0} ${it.Primary_Unit || ""}`}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isDropdownFetching && (
          <div className="text-center text-xs text-gray-400 py-2">Loading more...</div>
        )}
      </div>
    </div >
  );
}
export default function SaleAdd() {

  const dispatch = useDispatch();
  const TAX_RATES = {
    "GST0": 0,
    "GST0.25": 0.25,
    "GST3": 3,
    "GST5": 5,
    "GST12": 12,
    "GST18": 18,
    "GST28": 28,
    "GST40": 40,

    "IGST0": 0,
    "IGST0.25": 0.25,
    "IGST3": 3,
    "IGST5": 5,
    "IGST12": 12,
    "IGST18": 18,
    "IGST28": 28,
    "IGST40": 40,
  };
  const states = [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Lakshadweep",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal"
  ];
  const dropdownRef = useRef(null);
  const categoryRefs = useRef([]); // store refs for category dropdowns
  const itemRefs = useRef([]);
  const unitRefs = useRef([]);
  const baseSalePriceRef = useRef({});
  const baseSaleUnitRef = useRef({});
  // const masterMrpDiscountRef = useRef({});


  const navigate = useNavigate();
  const [partyCursor, setPartyCursor] = useState(null);
  const partyScrollRef = useRef(null);
  //const virtualPartyListRef = useRef(null);
  const [partySearch, setPartySearch] = useState("");
  //const [selectedParty, setSelectedParty] = useState(null);
  const [newCategory, setNewCategory] = useState("");

  const [showPartyModal, setShowPartyModal] = useState(false);
  //const [showSplitBox, setShowSplitBox] = useState(false);
  const [showGSTIN, setShowGSTIN] = useState("");
  const {
    data: partiesData,
    isFetching: isPartiesFetching,
  } = useGetAllPartiesCursorQuery({
    cursor: partyCursor,
    search: partySearch,
    limit: 20,
    scope: "sale-form-dropdown",
  });
  console.log("DROPDOWN DEBUG:", { partySearch, partyCursor, partiesData, isPartiesFetching })
  const parties = partiesData?.parties || [];
  const partiesHasMore = partiesData?.hasMore ?? false;
  const partiesNextCursor = partiesData?.nextCursor ?? null;

  const handlePartyLoadMore = useCallback(() => {
    if (!partiesHasMore || !partiesNextCursor || isPartiesFetching) return;
    setPartyCursor(partiesNextCursor);
  }, [partiesHasMore, partiesNextCursor, isPartiesFetching]);

  // reset cursor whenever the search text changes — starts a fresh page-1 fetch
  // useEffect(() => {
  //   setPartyCursor(null);
  // }, [partySearch])
  //const { data: parties } = useGetAllPartiesQuery();
  const [showItemAddModal, setShowItemAddModal] = useState(false);
  //const [newlyAddedItem, setNewlyAddedItem] = useState(null);

  // find this line in your code and add refetch:
  //const { data: items, refetch: refetchItems } = useGetAllItemsQuery();
  const [rows, setRows] = useState([
    {
      itemSearch: "", itemOpen: false, isExistingItem: false, isHSNLocked: false,
      isUnitLocked: false, CategoryOpen: false, categorySearch: "",
      unitOpen: false, unitSearch: "",
    }
  ]);
  const [activeItemRow, setActiveItemRow] = useState(null);

  const [itemCursor, setItemCursor] = useState(null);

  const activeSearch =
    activeItemRow !== null
      ? rows[activeItemRow]?.itemSearch || ""
      : "";
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(activeSearch), 300);
    return () => clearTimeout(timer);
  }, [activeSearch]);
  const {
    data: items,
    isFetching: isDropdownFetching,
    refetch: refetchItems

  } =
    useGetItemsForDropdownQuery(
      {
        cursor: itemCursor,
        search: debouncedSearch,
        limit: 20,
      },
      {
        skip: activeItemRow === null,
      }
    );

  const dropdownScrollRefs = useRef({});

  // helper to get/create the ref for row i
  const getDropdownScrollRef = (i) => {
    if (!dropdownScrollRefs.current[i]) {
      dropdownScrollRefs.current[i] = { current: null };
    }
    return dropdownScrollRefs.current[i];
  };



  useEffect(() => {
    setItemCursor(null);
  }, [activeItemRow, activeSearch]);

  const loadMoreItems = useCallback(() => {
    if (
      !isDropdownFetching &&
      items?.hasMore &&
      items?.nextCursor
    ) {
      setItemCursor(items.nextCursor);
    }
  }, [
    isDropdownFetching,
    items?.hasMore,
    items?.nextCursor,
  ]);



  const [getItemByName] = useLazyGetItemByNameQuery();

  const { data: banks = [], refetch: refetchBanks } = useGetAllBankAccountsQuery();
  const { data: categories } = useGetAllCategoriesQuery()

  const [open, setOpen] = useState(false);
  const [showEditPartyModal, setShowEditPartyModal] = useState(false);
  const [currentPartyDetails, setCurrentPartyDetails] = useState(null);
  //const[categoryOpen,setCategoryOpen] = useState(false);
  //const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState([]);

  //const [originalTotal, setOriginalTotal] = useState(null);
  const today = new Date().toISOString().split("T")[0];
  // add this state

  // const [newCategory, setNewCategory] = useState("");

  // const [confirmModal, setConfirmModal] = useState({
  //   open: false,
  //   item: null,
  //   rowIndex: null
  // });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    getValues,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(saleFormSchema),

    defaultValues: {
      Sale_Mode: "Credit",
      Sale_Category: "",
      Sale_Per_Unit_Price: "",
      Party_Name: "",
      Billing_Name: "",
      GSTIN: "",
      Phone_Number: "",
      Billing_Address: "",

      Invoice_Number: "",
      Invoice_Number_Prefix: "None",
      Invoice_Number_Value: "",
      Invoice_Date: today,
      Delivery_Date: today,

      State_Of_Supply: "",

      Transaction_Discount_Percentage: "",
      Transaction_Discount_Amount: "",
      Making_Charges_Percentage: "",
      Making_Charges_Amount: "",
      //Huid_Charges_Percentage: "",
      Huid_Charges_Amount: "",
      Huid_Tax_Type: "None",
      // Overall tax
      Tax_Type: "None",
      // Tax_Rate: "",
      // Tax_Amount: "",
      // Total_Taxable_Value: "0.00",
      // Total_Tax_Amount: "0.00",
      Total_Amount: "",
      Round_Off: "",
      Balance_Due: "",
      Total_Received: "",

      Terms_Conditions_Id: null,
      Terms_Conditions_Description: "",

      // splits: [
      //   {
      //     Payment_Type: "Cash",
      //     Bank_Account_Id: null,
      //     Reference_Number: "",
      //     Amount: "",
      //   },
      // ],
      splits: [],
      exchanges: [],
      items: [
        {
          //Item_Category: "",
          Item_Name: "",
          Item_HSN: "",
          Item_Purity: "",

          Quantity: "",
          Item_Unit: "",

          Sale_Price: "",

          //Discount_On_Sale_Price: "",
          //Discount_Type_On_Sale_Price: "Percentage",

          //Discount_On_MRP_For_Sale_Percentage: "",

          Amount: "",
        },
      ],
    },
  });

  const saleMode = watch("Sale_Mode");


  const itemsValues = watch("items");   // watch all item rows
  const totalReceived = watch("Total_Received"); // watch Total_Received
  // const { data: latestInvoiceNumber, refetch } = useGetLatestInvoiceNumberQuery();
  const {
    data: salePrefixesData,

  } = useGetTransactionPrefixesByTypeQuery("sale");
  const salePrefixes = salePrefixesData?.prefixes || [];

  const activeSalePrefix = salePrefixes.find(
    (prefix) => Number(prefix.is_active) === 1
  );
  console.log(activeSalePrefix, "activeSalePrefix", salePrefixes);

  const [selectedSalePrefix, setSelectedSalePrefix] = useState("");
  useEffect(() => {
    if (activeSalePrefix?.prefix_name) {
      setSelectedSalePrefix(activeSalePrefix.prefix_name);
    }
  }, [activeSalePrefix?.prefix_name]);
  console.log(selectedSalePrefix, "selectedSalePrefix");

  const [latestInvoiceNumber, setLatestInvoiceNumber] = useState(null);
  const [getLatestInvoiceNumber] = useLazyGetLatestInvoiceNumberQuery();
  useEffect(() => {
    if (!activeSalePrefix?.prefix_name) {
      return;
    }

    const prefix = activeSalePrefix.prefix_name;

    setSelectedSalePrefix(prefix);

    getLatestInvoiceNumber(prefix)
      .unwrap()
      .then((result) => {
        setLatestInvoiceNumber(result);

        const nextNumber =
          result?.newInvoiceNumber || "";

        //setInvoiceNumberPart(nextNumber);

        setValue(
          "Invoice_Number_Prefix",
          prefix,
          {
            shouldValidate: true,
          }
        );

        setValue(
          "Invoice_Number_Value",
          nextNumber,
          {
            shouldValidate: true,
          }
        );

        setValue(
          "Invoice_Number",
          `${prefix === "None" ? "" : prefix
          }${nextNumber}`,
          {
            shouldValidate: true,
          }
        );
      })
      .catch((error) => {
        console.error(
          "Failed to get latest invoice number:",
          error
        );
        toast.error("Failed to get latest invoice number");
      });
  }, [
    activeSalePrefix?.prefix_name,
    getLatestInvoiceNumber,
    setValue,
  ]);


  const { data: termsTemplates } = useGetAllTermsQuery("Sale_Invoice");

  // console.log(latestInvoiceNumber, "latestInvoiceNumber");


  const [addCategory] = useAddCategoryMutation();
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [activeUnitRow, setActiveUnitRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [isRoundOff, setIsRoundOff] = useState(false);

  const { data: itemUnits = [] } = useGetAllItemUnitsQuery();
  const [addSale, { isLoading: isAddingSale }] = useAddSaleMutation();
  //const { data: settingsData } = useGetAllSettingsQuery();
  // const settings = settingsData?.settings || [];
  // console.log(settings);
  // const showMRP =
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
  // const barcodeScanEnabled =
  //   Number(
  //     settings.find(
  //       (s) => s.setting_key === "barcode_scan"
  //     )?.setting_value
  //   ) === 1;

  // const directBarcodeScanEnabled =
  //   Number(
  //     settings.find(
  //       (s) => s.setting_key === "direct_barcode_scan"
  //     )?.setting_value
  //   ) === 1;

  // =========================================================
  // TAX / GST SETTINGS
  // =========================================================

  const {
    data: taxesGSTSettingsData,
  } = useGetAllTaxesAndGSTSettingsQuery();

  const taxesGSTSettings =
    taxesGSTSettingsData?.settings || [];

  // const enableGST =
  //   Number(
  //     taxesGSTSettings.find(
  //       (s) =>
  //         s.setting_key === "enable_gst"
  //     )?.setting_value
  //   ) === 1;

  const enableHSNCode =
    Number(
      taxesGSTSettings.find(
        (s) =>
          s.setting_key ===
          "enable_hsn_sac"
      )?.setting_value
    ) === 1;

  const enablePlaceOfSupply =
    Number(
      taxesGSTSettings.find(
        (s) =>
          s.setting_key ===
          "enable_place_of_supply"
      )?.setting_value
    ) === 1;
  const { data: transactionsSettingsData } = useGetAllTransactionsSettingsQuery();

  const transactionsSettings = transactionsSettingsData?.settings || [];

  const enableTransactionWiseDiscount =
    Number(
      transactionsSettings.find(
        (s) =>
          s.setting_key === "transaction_wise_discount"
      )?.setting_value
    ) === 1;

  // const showFreeQuantity =
  //   Number(
  //     transactionsSettings.find(
  //       (s) => s.setting_key === "free_item_quantity"
  //     )?.setting_value
  //   ) === 1;

  const enableBillingNameOfParties =
    Number(
      transactionsSettings.find(
        (s) => s.setting_key === "billing_name_of_parties"
      )?.setting_value
    ) === 1
  const [billingNameManuallyEntered, setBillingNameManuallyEntered] = useState(false);
  //const [partyMatched, //setPartyMatched] = useState(false);

  const showBillingName =
    enableBillingNameOfParties ||
    saleMode === "Cash" ||
    (saleMode === "Credit" && billingNameManuallyEntered);


  // helper to update a field in a specific row
  const handleRowChange = (index, field, value) => {
    setRows((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return updated;
    });
  };



  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close the Category dropdown if clicked outside its wrapper
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setCategoryOpen(false);
      }

      // Close row-wise dropdowns
      setRows((prev) =>
        prev.map((row, idx) => {
          const catRef = categoryRefs.current[idx];
          const itemRef = itemRefs.current[idx];
          const unitRef = unitRefs.current[idx];

          const clickedInsideCategory =
            catRef?.contains(event.target);

          const clickedInsideItem =
            itemRef?.contains(event.target);

          const clickedInsideUnit =
            unitRef?.contains(event.target);

          if (
            !clickedInsideCategory &&
            !clickedInsideItem &&
            !clickedInsideUnit
          ) {
            return {
              ...row,
              CategoryOpen: false,
              itemOpen: false,
              unitOpen: false,
            };
          }

          return row;
        })
      );
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  ;




  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const {
    fields: splitFields,
    append: appendSplit,
    remove: removeSplit,
  } = useFieldArray({
    control,
    name: "splits",
  });


  const {
    fields: exchangeFields,
    append: appendExchange,
    remove: removeExchange,
  } = useFieldArray({
    control,
    name: "exchanges",
  });



  const num = (v) => (v === undefined || v === null || v === "" ? 0 : Number(v));

  // helper to calculate amount in a specific row
  // const calculateRowAmount = (row, index, itemsValues) => {
  //   console.log(row, "row", index, "index", itemsValues, "itemsValues");
  //   const price = num(row.Sale_Price);
  //   const qty = row.Quantity || 0; // default 0
  //   const subtotal = price * qty;

  //   // discount
  //   let disc = num(row.Discount_On_Sale_Price);
  //   if ((row.Discount_Type_On_Sale_Price || "Percentage") === "Percentage") {
  //     disc = (subtotal * disc) / 100;
  //   }
  //   const afterDiscount = Math.max(0, subtotal - disc);

  //   // tax
  //   const taxPercent = TAX_RATES[row.Tax_Type] ?? 0;
  //   const taxAmount = (afterDiscount * taxPercent) / 100;

  //   const finalAmount = afterDiscount + taxAmount;

  //   // ✅ Recalculate total with current row updated
  //   let totalAmount = 0;
  //   itemsValues?.forEach((r, i) => {
  //     if (i === index) {
  //       // use updated values for current row
  //       totalAmount += parseFloat(finalAmount || 0);
  //     } else {
  //       totalAmount += parseFloat(r.Amount || 0);
  //     }
  //   });

  //   return {
  //     ...row,
  //     Quantity: Number(qty),
  //     Tax_Amount: taxAmount.toFixed(2),
  //     Amount: finalAmount.toFixed(2),
  //     Total_Amount: totalAmount.toFixed(2), // ✅ correct grand total
  //     Balance_Due: (totalAmount - num(totalReceived)).toFixed(2),
  //   };
  // };
  const calculateRowAmount = (row, index, itemsValues) => {
    const price = num(row.Sale_Price);
    const qty = Number(row.Quantity) || 0;

    // Item amount without discount or GST
    const finalAmount = price * qty;

    // Recalculate total with current row updated
    let totalAmount = 0;

    itemsValues?.forEach((r, i) => {
      if (i === index) {
        totalAmount += finalAmount;
      } else {
        totalAmount += num(r.Amount);
      }
    });

    return {
      ...row,
      Quantity: qty,
      //Tax_Amount: "0.00",
      Amount: finalAmount.toFixed(2),
      Total_Amount: totalAmount.toFixed(2),
      Balance_Due: (totalAmount - num(totalReceived)).toFixed(2),
    };
  };

  const getRawTotal = () => {
    const currentItems = getValues("items") || [];

    return currentItems.reduce(
      (sum, it) => sum + (Number(it.Amount) || 0),
      0
    );
  };
  const getTotalBeforeRoundOff = () => {
    const rawTotal = getRawTotal();

    const discountAmount =
      Number(watch("Transaction_Discount_Amount")) || 0;

    // Jewellery GST
    const taxType = watch("Tax_Type") || "None";
    const taxMatch = taxType.match(/(\d+(?:\.\d+)?)$/);
    const jewelleryRate = taxMatch ? Number(taxMatch[1]) : 0;

    const jewelleryGST = (rawTotal * jewelleryRate) / 100;

    // HUID charges + GST
    const huidAmount =
      Number(watch("Huid_Charges_Amount")) || 0;

    const huidTaxType = watch("Huid_Tax_Type") || "None";
    const huidMatch = huidTaxType.match(/(\d+(?:\.\d+)?)$/);
    const huidRate = huidMatch ? Number(huidMatch[1]) : 0;

    const huidGST = (huidAmount * huidRate) / 100;

    // Making charges
    const makingCharges =
      Number(watch("Making_Charges_Amount")) || 0;

    const afterDiscount = Math.max(
      0,
      rawTotal - discountAmount
    );

    return (
      afterDiscount +
      jewelleryGST +
      huidAmount +
      huidGST +
      makingCharges
    );
  };

  const applyRoundOff = (roundOffValue) => {
    const totalBeforeRoundOff = getTotalBeforeRoundOff();

    const newTotal = Math.max(
      0,
      totalBeforeRoundOff + Number(roundOffValue || 0)
    );

    setValue("Total_Amount", newTotal.toFixed(2), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };



  const syncTotalsAfterItemChange = (
    rawTotalOverride = null,
    discountAmountOverride = null
  ) => {
    const rawTotal =
      rawTotalOverride !== null
        ? Number(rawTotalOverride) || 0
        : Number(getRawTotal()) || 0;

    // ==================================
    // 1. TRANSACTION-WISE DISCOUNT
    // ==================================
    const discountPercentage =
      Number(watch("Transaction_Discount_Percentage")) || 0;

    const discountAmount =
      discountAmountOverride !== null
        ? Number(discountAmountOverride) || 0
        : discountPercentage > 0
          ? (rawTotal * discountPercentage) / 100
          : Number(watch("Transaction_Discount_Amount")) || 0;

    // Do not format the amount while manually typing it
    if (discountAmountOverride === null) {
      setValue(
        "Transaction_Discount_Amount",
        discountAmount > 0 ? discountAmount.toFixed(2) : "",
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );
    }

    // ==================================
    // 2. JEWELLERY GST
    // ==================================
    const taxType = watch("Tax_Type") || "None";
    const taxMatch = taxType.match(/(\d+(?:\.\d+)?)$/);
    const jewelleryRate = taxMatch ? Number(taxMatch[1]) : 0;

    const jewelleryGST = (rawTotal * jewelleryRate) / 100;

    // ==================================
    // 3. HUID CHARGES + HUID GST
    // ==================================
    const huidAmount =
      Number(watch("Huid_Charges_Amount")) || 0;

    const huidTaxType = watch("Huid_Tax_Type") || "None";
    const huidMatch = huidTaxType.match(/(\d+(?:\.\d+)?)$/);
    const huidRate = huidMatch ? Number(huidMatch[1]) : 0;

    const huidGST = (huidAmount * huidRate) / 100;

    // ==================================
    // 4. TOTAL TAXABLE VALUE & TOTAL GST
    // ==================================
    // const totalTaxableValue = rawTotal + huidAmount;

    // const totalTaxAmount = jewelleryGST + huidGST;

    // setValue(
    //   "Total_Taxable_Value",
    //   totalTaxableValue.toFixed(2),
    //   {
    //     shouldValidate: true,
    //     shouldDirty: true,
    //   }
    // );

    // setValue(
    //   "Total_Tax_Amount",
    //   totalTaxAmount.toFixed(2),
    //   {
    //     shouldValidate: true,
    //     shouldDirty: true,
    //   }
    // );

    // ==================================
    // 5. MAKING CHARGES (NO GST)
    // ==================================
    const makingCharges =
      Number(watch("Making_Charges_Amount")) || 0;

    // ==================================
    // 6. FINAL TOTAL BEFORE ROUND OFF
    // ==================================
    const afterDiscount = Math.max(
      0,
      rawTotal - discountAmount
    );

    const finalBeforeRoundOff =
      afterDiscount +
      jewelleryGST +
      huidAmount +
      huidGST +
      makingCharges;

    // ==================================
    // 7. ROUND OFF
    // ==================================
    const roundOff = isRoundOff
      ? Number(watch("Round_Off")) || 0
      : 0;

    const finalTotal = Math.max(
      0,
      finalBeforeRoundOff + roundOff
    );

    // ==================================
    // 8. TOTAL AMOUNT & BALANCE DUE
    // ==================================
    const totalReceived =
      Number(watch("Total_Received")) || 0;

    setValue("Total_Amount", finalTotal.toFixed(2), {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue(
      "Balance_Due",
      (finalTotal - totalReceived).toFixed(2),
      {
        shouldValidate: true,
        shouldDirty: true,
      }
    );
  };


  const handleAddRow = () => {
    setRows((prev) => [
      // only close CategoryOpen, preserve lock states
      ...prev.map((row) => ({
        ...row,
        CategoryOpen: false,
        itemOpen: false, // also close item dropdown if open
        unitOpen: false
      })),
      {
        itemSearch: "",
        itemOpen: false,
        CategoryOpen: false,
        isHSNLocked: false,
        isUnitLocked: false,
        isExistingItem: false,
        categorySearch: "",
        unitOpen: false,
        unitSearch: "",
      },
    ]);

    append({
      //Item_Category: "",
      Item_Name: "",
      Item_HSN: "",
      Item_Purity: "",
      Quantity: "",
      //Free_Quantity: "",
      Item_Unit: "",
      // MRP: "",
      // Discount_On_MRP_For_Sale_Percentage: "",
      Sale_Price: "",
      // Discount_On_Sale_Price: "",
      // Discount_Type_On_Sale_Price: "Percentage",
      // Tax_Type: "None",
      // Tax_Amount: "",
      Amount: "",
    });
  };



  const handleDeleteRow = (i) => {
    // Get current items BEFORE removal
    const currentItems = watch("items") || [];

    // Calculate subtotal AFTER deleting this row
    const newRawTotal = currentItems.reduce(
      (sum, row, idx) => {
        if (idx === i) return sum;

        return sum + (Number(row.Amount) || 0);
      },
      0
    );

    // Remove from UI
    setRows((prev) =>
      prev.filter((_, idx) => idx !== i)
    );

    // Remove from React Hook Form
    remove(i);

    // Recalculate discount + total + balance
    syncTotalsAfterItemChange(newRawTotal);
  };
  const formValues = watch();

  const sanitizeAmount = (value) => {
    let val = value.replace(/[^0-9.]/g, "");
    const parts = val.split(".");
    if (parts.length > 2) {
      val = parts[0] + "." + parts.slice(1).join("");
    }
    return val;
  };

  // repeatable: true  -> can be picked in more than one row (Cheque / Neft)
  // repeatable: false -> once picked in a row, disappears from every other row (Cash / a specific Bank)
  // const buildPaymentTypeOptions = (banks) => [
  //   { value: "Cash", label: "Cash", repeatable: false },
  //   { value: "Cheque", label: "Cheque", repeatable: true },
  //   { value: "Neft", label: "Neft", repeatable: true },
  //   ...(banks || []).map((bank) => ({
  //     value: `bank_${bank.Bank_Account_Id}`,
  //     label: bank.Account_Display_Name,
  //     repeatable: false,
  //   })),
  // ];

  const getRowIdentifier = (type, bankId) =>
    type === "Bank" ? `bank_${bankId ?? ""}` : type;

  // //Inside the component:


  // const handleAddPaymentType = () => {
  //   appendSplit({ Payment_Type: "", Bank_Account_Id: null, Reference_Number: "", Amount: "" });
  //   setShowSplitBox(true);
  // };

  // live-derived total — never stored as a separate field
  //const splitsWatch = watch("splits") || [];
  const splitsWatch = useWatch({
    control,
    name: "splits",
    defaultValue: [],
  });
  // const computedTotalReceived = splitsWatch.reduce(
  //   (sum, s) => sum + (parseFloat(s.Amount) || 0),
  //   0
  // );

  // one-directional: recompute Balance_Due whenever the total-amount or splits change.
  // (One-directional only — do NOT also sync splits from Balance_Due, that
  // two-way sync is exactly what caused the "value shown but still required"
  // bug in the Payment-Out modal.)
  const totalAmountWatch = watch("Total_Amount");
  const exchangesWatch = watch("exchanges") || [];

  const totalExchangeAmount = exchangesWatch.reduce(
    (sum, item) => sum + (Number(item.Amount) || 0),
    0
  );

  const netPayable = Math.max(
    0,
    (Number(totalAmountWatch) || 0) - totalExchangeAmount
  );
  useEffect(() => {
    const totalPaid = splitsWatch.reduce(
      (sum, split) => sum + (Number(split.Amount) || 0),
      0
    );

    const balance = Math.max(0, netPayable - totalPaid);

    // Update Total Received instantly
    setValue("Total_Received", totalPaid.toFixed(2), {
      shouldValidate: false,
      shouldDirty: true,
    });

    // Update Balance Due instantly
    setValue("Balance_Due", balance.toFixed(2), {
      shouldValidate: false,
      shouldDirty: true,
    });
  }, [netPayable, splitsWatch, setValue]);
  // useEffect(() => {
  //   //const bal = (Number(totalAmountWatch) || 0) - computedTotalReceived;
  //   const bal = (Number(totalAmountWatch) || 0)
  //   setValue("Balance_Due", bal.toFixed(2), { shouldValidate: false, shouldDirty: true });
  //   // setValue("Total_Received", computedTotalReceived.toFixed(2), {
  //   //   shouldValidate: false,
  //   //   shouldDirty: true,
  //   // });
  //   // if (splitsWatch.length > 1) {
  //   //   setValue("Total_Received", computedTotalReceived.toFixed(2), {
  //   //     shouldValidate: false,
  //   //     shouldDirty: true,
  //   //   });
  //   // }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [totalAmountWatch]);

  // useEffect(() => {
  //   if (saleMode === "Cash") {
  //     const total = Number(totalAmountWatch) || 0;

  //     setValue(
  //       "splits.0.Amount",
  //       total > 0 ? total.toFixed(2) : "",
  //       {
  //         shouldDirty: true,
  //         shouldValidate: true,
  //       }
  //     );
  //   }
  // }, [saleMode, totalAmountWatch, setValue]);
  // useEffect(() => {
  //   if (saleMode !== "Cash") return;

  //   const cashIndex = splitsWatch.findIndex(
  //     (split) => split.Payment_Type === "Cash"
  //   );

  //   if (cashIndex === -1) return;

  //   const otherPayments = splitsWatch.reduce(
  //     (sum, split) => {
  //       if (split.Payment_Type === "Cash") return sum;
  //       return sum + (Number(split.Amount) || 0);
  //     },
  //     0
  //   );

  //   const cashAmount = Math.max(0, netPayable - otherPayments);

  //   const currentCashAmount =
  //     Number(splitsWatch[cashIndex].Amount) || 0;

  //   if (currentCashAmount !== cashAmount) {
  //     setValue(
  //       `splits.${cashIndex}.Amount`,
  //       cashAmount.toFixed(2),
  //       {
  //         shouldDirty: true,
  //         shouldValidate: true,
  //       }
  //     );
  //   }
  // }, [saleMode, netPayable, splitsWatch, setValue]);





  const onSubmit = async (data) => {
    console.log("Form Data (from RHF):", data);

    // =========================================================
    // 1. ITEMS
    // =========================================================

    const itemsWithDefaults = (data.items || []).map((item) => ({
      Item_Id: item.Item_Id,
      Item_Name: item.Item_Name,
      Item_HSN: item.Item_HSN || "",
      //Item_Category: item.Item_Category || "",
      Quantity: Number(item.Quantity) || 0,
      Item_Unit: item.Item_Unit || "",
      Sale_Price: Number(item.Sale_Price) || 0,
      Amount: Number(item.Amount) || 0,
    }));

    // =========================================================
    // 2. SALE TOTAL — GROSS AMOUNT
    // =========================================================

    const totalAmount = Number(data.Total_Amount) || 0;

    // =========================================================
    // 3. EXCHANGE ROWS
    // =========================================================

    const validExchanges = (data.exchanges || [])
      .filter((item) => item.Item_Name?.trim())
      .map((item) => ({
        Item_Name: item.Item_Name.trim(),
        Quantity: Number(item.Quantity) || 0,
        Rate: Number(item.Rate) || 0,
        Amount: Number(item.Amount) || 0,
      }));

    // =========================================================
    // 4. PAYMENT SPLITS
    // =========================================================

    const validSplits = (data.splits || [])
      .filter((split) => split.Payment_Type)
      .map((split) => ({
        ...split,
        Amount: Number(split.Amount) || 0,
      }));

    // =========================================================
    // 5. TOTAL RECEIVED — FROM PAYMENT SPLITS
    // =========================================================

    const totalReceived = validSplits.reduce(
      (sum, split) => sum + split.Amount,
      0
    );

    // =========================================================
    // 6. BUILD PAYLOAD
    // =========================================================

    const payload = {
      ...data,

      items: itemsWithDefaults,
      exchanges: validExchanges,
      splits: validSplits,

      // Invoice-level fields
      Delivery_Date: data.Delivery_Date || null,
      Tax_Type: data.Tax_Type || "None",

      Huid_Charges_Amount:
        Number(data.Huid_Charges_Amount) || 0,

      Huid_Tax_Type: data.Huid_Tax_Type || "None",

      Making_Charges_Percentage:
        Number(data.Making_Charges_Percentage) || 0,

      Making_Charges_Amount:
        Number(data.Making_Charges_Amount) || 0,

      // Transaction discount
      Transaction_Discount_Percentage:
        Number(data.Transaction_Discount_Percentage) || 0,

      Transaction_Discount_Amount:
        Number(data.Transaction_Discount_Amount) || 0,

      // Gross sale amount — do not deduct exchange here
      Total_Amount: Number(totalAmount.toFixed(2)),

      Total_Received: Number(totalReceived.toFixed(2)),

      // Backend calculates Balance_Due
    };

    console.log("Final Sale Payload:", payload);

    // =========================================================
    // 7. SUBMIT
    // =========================================================

    try {
      const res = await addSale({
        body: payload,
      }).unwrap();

      console.log("Successfully:", res);

      const resData = res?.data || res;

      if (!resData?.success) {
        toast.error("Failed to add new sale");
        return;
      }

      // =======================================================
      // 8. CACHE INVALIDATION
      // =======================================================

      dispatch(
        reportApi.util.invalidateTags([
          "DayWiseTransactions",
        ])
      );

      dispatch(
        itemApi.util.invalidateTags([
          { type: "Item", id: "LIST" },
          { type: "Item", id: "DROPDOWN" },
          { type: "ItemsByCategory", id: "LIST" },
          { type: "ItemLedger", id: "LIST" },
        ])
      );

      dispatch(
        saleApi.util.invalidateTags([
          { type: "Invoice", id: "LATEST" },
        ])
      );

      dispatch(
        saleApi.util.invalidateTags(["Sale"])
      );

      dispatch(
        cashInHandApi.util.invalidateTags([
          "CashInHand",
        ])
      );

      dispatch(
        bankAccountApi.util.invalidateTags([
          "BankAccount",
        ])
      );

      dispatch(
        partyApi.util.invalidateTags([
          "Party",
          "PartyLedger",
        ])
      );

      toast.success("New Sale added successfully!");

      // =======================================================
      // 9. NAVIGATION
      // =======================================================

      navigate("/sale/all-sales");

    } catch (error) {
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Failed to add new sale";

      toast.error(errorMessage);

      console.error("Submission failed", error);
    }
  };


  useEffect(() => {
    const gstin = parties?.parties?.find(
      (party) => party.Party_Name === watch("Party_Name")
    )?.GSTIN;

    setShowGSTIN(gstin || ""); // ✅ never undefined
  }, [watch("Party_Name"), parties]);



  //   const handleItemSelect = (it, i) => {
  //     console.log("Selected Item:", it, "at row", i);
  //     masterMrpDiscountRef.current[i] =
  //       Number(it.Discount_On_MRP_For_Sale) > 0
  //         ? Number(it.Discount_On_MRP_For_Sale)
  //         : "";
  //     const masterSaleDiscount =
  //       Number(it.Discount_On_Sale_Price) > 0
  //         ? it.Discount_On_Sale_Price
  //         : itemsValues[i]?.Discount_On_Sale_Price ?? "";

  //     const masterSaleDiscountType =
  //       Number(it.Discount_On_Sale_Price) > 0
  //         ? it.Discount_Type_On_Sale_Price || "Percentage"
  //         : itemsValues[i]?.Discount_Type_On_Sale_Price || "Percentage";
  //     committedItemRef.current[i] = it.Item_Id;
  //     setRows((prev) => {
  //       const updated = [...prev];
  //       updated[i] = {
  //         ...updated[i],
  //         Item_Category: it.Item_Category || "",
  //         Item_HSN: it.Item_HSN || "",
  //         categorySearch: it.Item_Category || "",
  //         isExistingItem: true,
  //         isHSNLocked: false,
  //         isUnitLocked: false,
  //         // CURRENT MASTER CONFIG
  //         Primary_Unit: it.Primary_Unit || null,
  //         Secondary_Unit: it.Secondary_Unit || null,
  //         Conversion_Rate: it.Conversion_Rate || null,

  //         // CURRENT PRIMARY + SECONDARY ONLY
  //         Available_Units: Array.isArray(it.Available_Units)
  //           ? it.Available_Units
  //           : [],
  //         Discount_On_Sale_Price: masterSaleDiscount,

  //         Discount_Type_On_Sale_Price: masterSaleDiscountType,
  //         // Discount_On_Sale_Price: it.Discount_On_Sale_Price ?? "",
  //         // Discount_Type_On_Sale_Price:
  //         //   it.Discount_Type_On_Sale_Price || "Percentage",
  //       };
  //       return updated;
  //     });

  //     handleRowChange(i, "itemSearch", it.Item_Name);
  //     handleRowChange(i, "isExistingItem", true);
  //     handleRowChange(i, "CategoryOpen", false);

  //     setValue(`items.${i}.Item_Category`, it.Item_Category, { shouldValidate: true, shouldDirty: true });
  //     setValue(`items.${i}.Item_Name`, it.Item_Name, { shouldValidate: true, shouldDirty: true });
  //     setValue(`items.${i}.Item_HSN`, it.Item_HSN, { shouldValidate: true, shouldDirty: true });
  //     // setValue(`items.${i}.MRP`, it.MRP || "", {
  //     //   shouldValidate: true,
  //     //   shouldDirty: true,
  //     // });

  //     // setValue(
  //     //   `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
  //     //   it.Discount_On_MRP_For_Sale || "",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );
  //     // setValue(`items.${i}.Sale_Price`, it.Sale_Price || 0.0, { shouldValidate: true, shouldDirty: true });
  //     // const mrp = Number(it.MRP) || 0;
  //     // const mrpDiscount =
  //     //   Number(it.Discount_On_MRP_For_Sale) || 0;

  //     // const calculatedSalePrice =
  //     //   calculateSalePriceFromMRP && mrp > 0
  //     //     ? (mrp - (mrp * mrpDiscount) / 100).toFixed(2)
  //     //     : (it.Sale_Price || "");
  // const calculatedSalePrice =
  //         it.Sale_Price || "";

  //     // setValue(
  //     //   `items.${i}.MRP`,
  //     //   showMRP && Number(it.MRP) > 0
  //     //     ? it.MRP
  //     //     : "",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );
  //     // MRP discount from master
  //     // setValue(
  //     //   `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
  //     //   it.Discount_On_MRP_For_Sale || "",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );
  //     // setValue(
  //     //   `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
  //     //   showMRP && calculateSalePriceFromMRP
  //     //     ? (Number(it.Discount_On_MRP_For_Sale) > 0
  //     //       ? it.Discount_On_MRP_For_Sale
  //     //       : "")
  //     //     : "",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );

  //     // Sale Price calculated from MRP + MRP discount
  //     setValue(
  //       `items.${i}.Sale_Price`,
  //       calculatedSalePrice,
  //       {
  //         shouldValidate: true,
  //         shouldDirty: true,
  //       }
  //     );

  //     // setValue(
  //     //   `items.${i}.Discount_On_Sale_Price`,
  //     //   it.Discount_On_Sale_Price ?? "",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );

  //     // setValue(
  //     //   `items.${i}.Discount_Type_On_Sale_Price`,
  //     //   it.Discount_Type_On_Sale_Price || "Percentage",
  //     //   {
  //     //     shouldValidate: true,
  //     //     shouldDirty: true,
  //     //   }
  //     // );
  //     setValue(
  //       `items.${i}.Discount_On_Sale_Price`,
  //       masterSaleDiscount,
  //       {
  //         shouldValidate: true,
  //         shouldDirty: true,
  //       }
  //     );

  //     setValue(
  //       `items.${i}.Discount_Type_On_Sale_Price`,
  //       masterSaleDiscountType,
  //       {
  //         shouldValidate: true,
  //         shouldDirty: true,
  //       }
  //     );
  //     setValue(`items.${i}.Quantity`, 1, { shouldValidate: true, shouldDirty: true });
  //     //setValue(`items.${i}.Item_Unit`, it.Item_Unit, { shouldValidate: true, shouldDirty: true });
  //     setValue(
  //       `items.${i}.Item_Unit`,
  //       it.Primary_Unit || "",
  //       {
  //         shouldValidate: true,
  //         shouldDirty: true,
  //       }
  //     );
  //     baseSalePriceRef.current[i] = Number(it.Sale_Price) || 0;
  //     baseSaleUnitRef.current[i] = it.Primary_Unit || "";
  //     setValue(`items.${i}.Tax_Type`, it.Tax_Type, { shouldValidate: true, shouldDirty: true });
  //     handleRowChange(i, "itemOpen", false);

  //     const { Tax_Amount, Amount, Total_Amount, Balance_Due } = calculateRowAmount(
  //       {
  //         ...itemsValues[i],
  //         Item_Name: it.Item_Name,
  //         Sale_Price: calculatedSalePrice,
  //         //Sale_Price: it.Sale_Price,
  //         Quantity: itemsValues[i]?.Quantity || 0,
  //         Discount_On_Sale_Price: masterSaleDiscount,

  //         Discount_Type_On_Sale_Price: masterSaleDiscountType,
  //         //Discount_On_Sale_Price: it.Discount_On_Sale_Price ?? 0,

  //         //Discount_Type_On_Sale_Price: it.Discount_Type_On_Sale_Price || "Percentage",
  //         // Discount_On_Sale_Price: itemsValues[i]?.Discount_On_Sale_Price || 0,
  //         // Discount_Type_On_Sale_Price: itemsValues[i]?.Discount_Type_On_Sale_Price,
  //         Tax_Type: itemsValues[i]?.Tax_Type,
  //       },
  //       i,
  //       itemsValues
  //     );

  //     setValue(`items.${i}.Tax_Amount`, Tax_Amount);
  //     setValue(`items.${i}.Amount`, Amount);
  //     syncTotalsAfterItemChange()
  //     // setValue(`Total_Amount`, Total_Amount);
  //     // setValue(`Balance_Due`, Balance_Due);
  //   };
  console.log("Current form values:", formValues);
  console.log("Form errors:", errors);
  //const paymentType = watch("splits.0.Payment_Type");

  //console.log("Total Amount Watch:", totalAmountWatch);
  const calculateTotals = (items = []) => {
    return items.reduce(
      (acc, item) => {
        const qty = Number(item.Quantity) || 0;
        //const freeQuantity = Number(item.Free_Quantity) || 0
        const price = Number(item.Sale_Price) || 0;

        const subtotal = qty * price;

        // const discountRaw =
        //   Number(item.Discount_On_Sale_Price) || 0;

        // const discount =
        //   item.Discount_Type_On_Sale_Price === "Percentage"
        //     ? (subtotal * discountRaw) / 100
        //     : discountRaw * qty;

        acc.totalQty += qty;
        //acc.freeQuantity += freeQuantity
        //acc.totalDiscount += discount;
        //acc.totalTax += Number(item.Tax_Amount) || 0;
        acc.totalAmount += Number(item.Amount) || 0;

        return acc;
      },
      {
        totalQty: 0,
        //freeQuantity: 0,
        //totalDiscount: 0,
        //totalTax: 0,
        totalAmount: 0,
      }
    );
  };
  const totals = calculateTotals(itemsValues || []);


  const partyWasCommittedRef = useRef(false);
  const committedPartyNameRef = useRef("");
  const committedItemRef = useRef({});
  const findFirstError = (obj) => {
    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (value?.message) {
        return { path: key, message: value.message };
      }

      if (value && typeof value === "object") {
        const result = findFirstError(value);
        if (result) return result;
      }
    }

    return null;
  };
  const handleFormErrors = (errors) => {
    const firstError = findFirstError(errors);

    if (firstError) {
      toast.error(firstError.message);
    }
  };
  const [categorySearch, setCategorySearch] = useState("")
  const [categoryOpen, setCategoryOpen] = useState(false)
  //const [categorySelected, setCategorySelected] = useState(null);

  const handleSelect = (cat) => {
    setSelected(cat.Item_Category);

    // Set category
    setValue("Sale_Category", cat.Item_Category, {
      shouldValidate: true,
      shouldDirty: true,
    });

    // Auto-fill HUID charges
    setValue("Huid_Charges_Amount", cat.HUID_Charges ?? "", {
      shouldValidate: true,
      shouldDirty: true,
    });

    // Auto-fill Rate Per Gram
    setValue("Sale_Per_Unit_Price", cat.Rate_Per_Gram ?? "", {
      shouldValidate: true,
      shouldDirty: true,
    });

    setCategorySearch(cat.Item_Category);
    setCategoryOpen(false);
  };


  const handleAddCategory = async () => {

    if (newCategory.trim() === "") {
      return
    }
    else if (newCategory.trim() !== "") {
      try {
        // ✅ Call backend
        const res = await addCategory({
          body: { Item_Category: newCategory.trim() },
        });

        // Some RTK Query wrappers put the response under `.data`
        const data = res?.data || res;

        if (data?.success) {
          const addedCat = newCategory.trim();

          // ✅ Auto-select the new category (single value)
          //setSelected(addedCat);
          setValue("Item_Category", addedCat); // directly set single category

          // ✅ Refresh cache
          dispatch(itemApi.util.invalidateTags(["Category"]));

          // ✅ Reset modal & input
          setShowModal(false);
          // setNewCategory("");
          // setOpen(true);
        } else {
          console.warn("⚠️ Category not added. Response:", data);
        }
      } catch (err) {
        console.error("❌ Error adding category:", err);
      }
    }
  };
  const getCategorySalePerUnitPrice = (ratePerGram, unit) => {
    if (
      ratePerGram === null ||
      ratePerGram === undefined ||
      String(ratePerGram).trim() === ""
    ) {
      return "";
    }

    const rate = Number(ratePerGram);

    if (!Number.isFinite(rate)) return "";

    const normalizedUnit = String(unit || "")
      .trim()
      .toLowerCase();

    const gramUnits = ["g", "gm", "gms", "gram", "grams"];
    const kgUnits = ["kg", "kgs", "kilogram", "kilograms"];

    if (gramUnits.includes(normalizedUnit)) {
      return rate.toFixed(2);
    }

    if (kgUnits.includes(normalizedUnit)) {
      return (rate * 1000).toFixed(2);
    }

    return "";
  };
  return (
    <>


      {/* Main Content */}
      {/* <div className="sb2-2-3">
                    <div className="row" style={{margin: "0px"}}>
                        <div className="col-md-12">
                            <div style={{padding: "20px"}}
                            className="box-inn-sp"> */}

      {/* <div style={{ padding: "20px" }}
        className="flex flex-col bg-white"
        > */}
      <div
        className="flex flex-col bg-white"
        style={{
          height: "100%",
          minHeight: 0,
          overflow: "hidden",
          padding: "20px",
          boxSizing: "border-box",
          //  marginTop: "2rem"
        }}
      >
        {/* "inn-title w-full px-2 py-3" */}
        <div style={{ marginTop: "2rem" }} className="inn-title w-full px-2 py-2">

          <div className="
    flex flex-col sm:flex-row 
    justify-between 
    items-start sm:items-center 
    w-full 
  
    mt-4               /* ⭐ Adds spacing from top header */
  ">

            {/* LEFT HEADER */}
            <div className="w-full sm:w-auto mt-4">

              <div className="flex  gap-3 mb-4">
                <h4 className="text-xl sm:text-2xl font-bold  sm:mb-2 mt-2">Add New Sale</h4>
                {/* <span className="text-sm font-medium text-gray-700">Sale Mode:</span> */}

                <div
                  className="flex items-center gap-3 cursor-pointer select-none whitespace-nowrap"

                // onClick={() => {
                //   const currentMode = getValues("Sale_Mode");
                //   const nextMode =
                //     currentMode === "Credit" ? "Cash" : "Credit";

                //   console.log("TOGGLE START", {
                //     currentMode,
                //     nextMode,
                //     billingName: getValues("Billing_Name"),
                //     partyName: getValues("Party_Name"),
                //   });

                //   if (nextMode === "Cash") {
                //     const currentBillingName = getValues("Billing_Name");
                //     const partyName = getValues("Party_Name");

                //     console.log("CASH CONDITION", {
                //       currentBillingName,
                //       partyName,
                //       shouldFill:
                //         !currentBillingName?.trim() && partyName?.trim(),
                //     });

                //     if (!currentBillingName?.trim() && partyName?.trim()) {
                //       console.log("SETTING BILLING NAME TO:", partyName);

                //       setValue("Billing_Name", partyName.trim(), {
                //         shouldDirty: true,
                //         shouldValidate: true,
                //       });

                //       setBillingNameManuallyEntered(true);
                //     }
                //   }

                //   setValue("Sale_Mode", nextMode, {
                //     shouldDirty: true,
                //     shouldValidate: true,
                //   });
                // }}
                >
                  {/* Credit */}
                  {/* <span
                    style={{
                      color: "#4CA1AF",
                      fontWeight: 600,
                      fontSize: 14
                    }}
                  >
                    Credit
                  </span>

                 
                  <div
                    style={{
                      width: 52,
                      height: 28,
                      borderRadius: 50,
                      background: "#4CA1AF",
                      position: "relative",
                      cursor: "pointer",
                      transition: "all .35s ease",
                      boxShadow: "0 0 8px rgba(76,161,175,.35)"
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 3,
                        //left: saleMode === "Credit" ? 27 : 3,
                        left: saleMode === "Credit" ? 3 : 27,
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "#fff",
                        transition: "all .35s ease",
                        boxShadow: "0 3px 8px rgba(0,0,0,.25)"
                      }}
                    />
                  </div>

                
                  <span
                    style={{
                      color: "#4CA1AF",
                      fontWeight: 600,
                      fontSize: 14
                    }}
                  >
                    Cash
                  </span> */}
                </div>
              </div>
              {/* <p className="text-gray-500 mb-2 sm:mb-4">
        Add new sale details
      </p> */}
            </div>

            {/* RIGHT BUTTON SECTION */}
            <div className="
      w-full sm:w-auto 
      flex flex-wrap sm:flex-nowrap 
      justify-start sm:justify-end 
      gap-3
    ">
              <button
                type="button"
                onClick={() => navigate("/sale/all-sales")}
                className="text-white font-bold py-2 px-4 rounded"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                Back
              </button>

              <button
                type="button"
                onClick={() => navigate("/sale/all-sales")}
                className="text-white py-2 px-4 rounded"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                All Sales
              </button>
            </div>

          </div>
        </div>


        <div
          //style={{ padding: "0", backgroundColor: "#f1f1f19d" }} 
          //className="tab-inn"
          style={{
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
            padding: "0px",
            backgroundColor: "#f1f1f19d",
          }}
          className="tab-inn flex flex-col"
        >
          <form onSubmit={handleSubmit(onSubmit, handleFormErrors)}
            className="flex flex-col"
            style={{
              flex: 1,
              minHeight: 0,
              minWidth: 0,
              overflow: "hidden",

            }}
          >

            <div
              style={{
                flex: 1,
                minHeight: 0,

                minWidth: 0,
                overflowY: "auto",
                overflowX: "hidden",
              }}
            >
              <div className="flex flex-col justify-between gap-32 p-2 w-full lg:flex-row heading-wrapper">

                {/* ══════════════════ LEFT SIDE ══════════════════ */}
                <div className="flex flex-col gap-4 w-full lg:w-2/3">

                  {/* ── ROW 1: Party */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">



                    <div className="flex flex-col gap-2 relative party-class">
                      <span className="whitespace-nowrap active">
                        Party
                        {/* {saleMode === "Cash" ? "Party (Optional)" : "Party"} */}
                        {saleMode === "Credit" && (
                          <span className="text-red-500">*</span>
                        )}
                      </span>

                      <div className="relative w-full">
                        <div
                          className="flex flex-row border rounded-md bg-white cursor-pointer"
                          onClick={() => setOpen((prev) => !prev)}
                        >
                          <input
                            type="text"
                            id="Party_Name"
                            value={partySearch}
                            // onChange={(e) => {
                            //   setPartyCursor(null);
                            //   const value = e.target.value;
                            //   //setSelectedParty(null);
                            //   setPartySearch(value);

                            //   setValue("Party_Name", value, {
                            //     shouldValidate: true,
                            //     shouldDirty: true,
                            //   });

                            //   setOpen(true);

                            //   // =========================
                            //   // CLEAR SEARCH
                            //   // =========================
                            //   if (!value.trim()) {
                            //     setPartyCursor(null);
                            //     ////setPartyMatched(false);
                            //     setBillingNameManuallyEntered(false);

                            //     setValue("GSTIN", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });

                            //     setValue("Billing_Address", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });

                            //     setValue("Billing_Name", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });

                            //     setCurrentPartyDetails(null);

                            //     return;
                            //   }

                            //   // =========================
                            //   // EXACT PARTY MATCH
                            //   // =========================
                            //   const matchedParty = parties.find(
                            //     (p) =>
                            //       p.Party_Name?.toLowerCase() ===
                            //       value.trim().toLowerCase()
                            //   );

                            //   if (matchedParty) {
                            //     ////setPartyMatched(true);

                            //     // setBillingNameManuallyEntered(
                            //     //   !!matchedParty.Billing_Name?.trim()
                            //     // );
                            //     //   setValue(
                            //     //   "Billing_Name",
                            //     //   matchedParty.Billing_Name || "",
                            //     //   {
                            //     //     shouldValidate: true,
                            //     //     shouldDirty: true,
                            //     //   }
                            //     // );
                            //     const billingName =
                            //       matchedParty.Billing_Name?.trim() ||
                            //       (enableBillingNameOfParties
                            //         ? matchedParty.Party_Name?.trim()
                            //         : "");

                            //     setBillingNameManuallyEntered(!!billingName);

                            //     setValue("Billing_Name", billingName, {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });
                            //     setValue("GSTIN", matchedParty.GSTIN || "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });

                            //     const defaultBilling =
                            //       matchedParty.addresses?.find(
                            //         (a) =>
                            //           a.Address_Type === "Billing" &&
                            //           a.Is_Default
                            //       );

                            //     setValue(
                            //       "Billing_Address",
                            //       defaultBilling?.Address_Text || "",
                            //       {
                            //         shouldValidate: true,
                            //         shouldDirty: true,
                            //       }
                            //     );



                            //     setCurrentPartyDetails(matchedParty);
                            //     setValue("Phone_Number", matchedParty.Phone_Number || "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });
                            //   } else {
                            //     setValue("GSTIN", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });

                            //     setValue("Billing_Address", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });
                            //     //setPartyMatched(false);
                            //     setBillingNameManuallyEntered(false);
                            //     setValue("Billing_Name", "", {
                            //       shouldValidate: true,
                            //       shouldDirty: true,
                            //     });
                            //     // setValue("Phone_Number", "", {
                            //     //   shouldValidate: true,
                            //     //   shouldDirty: true,
                            //     // })

                            //     setCurrentPartyDetails(null);
                            //   }
                            // }}
                            onChange={(e) => {
                              setPartyCursor(null);

                              const value = e.target.value;

                              setPartySearch(value);

                              setValue("Party_Name", value, {
                                shouldValidate: true,
                                shouldDirty: true,
                              });

                              setOpen(true);

                              // =====================================================
                              // CLEAR PARTY SEARCH
                              // DO NOT CLEAR PHONE / BILLING NAME / BILLING ADDRESS
                              // WHILE TYPING
                              // =====================================================

                              if (!value.trim()) {
                                setValue("GSTIN", "", {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                return;
                              }

                              // =====================================================
                              // PARTY MATCH
                              // ONLY UPDATE GSTIN WHILE TYPING
                              // =====================================================

                              const matchedParty = parties.find(
                                (p) =>
                                  p.Party_Name?.trim()?.toLowerCase() ===
                                  value.trim().toLowerCase()
                              );

                              if (matchedParty) {
                                setValue("GSTIN", matchedParty.GSTIN || "", {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });
                              } else {
                                setValue("GSTIN", "", {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });
                              }
                            }}

                            onClick={(e) => {
                              e.stopPropagation();
                              setOpen(true);
                            }}

                            // =========================
                            // MANUAL PARTY NAME
                            // =========================
                            // onBlur={() => {
                            //   setTimeout(() => {
                            //     const typedValue =
                            //       partySearch?.trim()?.toLowerCase();

                            //     const matchedParty = parties.find(
                            //       (p) =>
                            //         p.Party_Name?.toLowerCase() ===
                            //         typedValue
                            //     );

                            //     if (matchedParty) {
                            //       setPartyCursor(null);   // ← add this
                            //       setPartySearch(matchedParty.Party_Name);
                            //       setValue("Phone_Number", matchedParty.Phone_Number || "", {
                            //         shouldValidate: true,
                            //         shouldDirty: true,
                            //       });
                            //       setValue(
                            //         "Party_Name",
                            //         matchedParty.Party_Name,
                            //         {
                            //           shouldValidate: true,
                            //           shouldDirty: true,
                            //         }
                            //       );

                            //       setValue(
                            //         "GSTIN",
                            //         matchedParty.GSTIN || "",
                            //         {
                            //           shouldValidate: true,
                            //           shouldDirty: true,
                            //         }
                            //       );

                            //       const defaultBilling =
                            //         matchedParty.addresses?.find(
                            //           (a) =>
                            //             a.Address_Type === "Billing" &&
                            //             a.Is_Default
                            //         );

                            //       setValue(
                            //         "Billing_Address",
                            //         defaultBilling?.Address_Text || "",
                            //         {
                            //           shouldValidate: true,
                            //           shouldDirty: true,
                            //         }
                            //       );
                            //       // if (!getValues("Billing_Name")?.trim()) {
                            //       //   setBillingNameManuallyEntered(
                            //       //     !!matchedParty.Billing_Name?.trim()
                            //       //   );
                            //       //   //setBillingNameManuallyEntered(false);

                            //       //   setValue(
                            //       //     "Billing_Name",
                            //       //     matchedParty.Billing_Name || "",
                            //       //     {
                            //       //       shouldValidate: true,
                            //       //       shouldDirty: true,
                            //       //     }
                            //       //   );
                            //       // }
                            //       if (!getValues("Billing_Name")?.trim()) {
                            //         const billingName =
                            //           matchedParty.Billing_Name?.trim() ||
                            //           (enableBillingNameOfParties
                            //             ? matchedParty.Party_Name?.trim()
                            //             : "");

                            //         setBillingNameManuallyEntered(!!billingName);

                            //         setValue("Billing_Name", billingName, {
                            //           shouldValidate: true,
                            //           shouldDirty: true,
                            //         });
                            //       }
                            //       // setBillingNameManuallyEntered(false);
                            //       // setValue(
                            //       //   "Billing_Name",
                            //       //   matchedParty.Billing_Name || "",
                            //       //   {
                            //       //     shouldValidate: true,
                            //       //     shouldDirty: true,
                            //       //   }
                            //       // );

                            //       setCurrentPartyDetails(matchedParty);
                            //     } else {
                            //       //setPartyMatched(false);
                            //       setBillingNameManuallyEntered(false);

                            //       setValue("Billing_Name", "", {
                            //         shouldValidate: true,
                            //         shouldDirty: true,
                            //       });
                            //     }

                            //     setOpen(false);
                            //   }, 150);
                            // }}
                            onBlur={() => {
                              setTimeout(() => {
                                const typedValue =
                                  partySearch?.trim()?.toLowerCase();

                                const matchedParty = parties.find(
                                  (p) =>
                                    p.Party_Name?.trim()?.toLowerCase() === typedValue
                                );

                                // =====================================================
                                // EXACT PARTY MATCH
                                // =====================================================

                                if (matchedParty) {
                                  setPartyCursor(null);

                                  setPartySearch(matchedParty.Party_Name);

                                  setValue("Party_Name", matchedParty.Party_Name, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  setValue("GSTIN", matchedParty.GSTIN || "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  // =====================================================
                                  // CHECK CURRENTLY COMMITTED PARTY
                                  // =====================================================

                                  const isCommittedParty =
                                    typedValue ===
                                    committedPartyNameRef.current
                                      ?.trim()
                                      ?.toLowerCase();

                                  // =====================================================
                                  // PARTY ACTUALLY CHANGED
                                  // LOAD MASTER VALUES
                                  // =====================================================

                                  if (!isCommittedParty) {

                                    // ===================================================
                                    // BILLING NAME → MASTER
                                    // ===================================================

                                    const billingName =
                                      matchedParty.Billing_Name?.trim() ||
                                      (enableBillingNameOfParties
                                        ? matchedParty.Party_Name?.trim()
                                        : "");

                                    setBillingNameManuallyEntered(!!billingName);

                                    setValue("Billing_Name", billingName, {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    // ===================================================
                                    // BILLING ADDRESS → MASTER
                                    // ===================================================

                                    const defaultBilling =
                                      matchedParty.addresses?.find(
                                        (a) =>
                                          a.Address_Type === "Billing" &&
                                          a.Is_Default
                                      );

                                    setValue(
                                      "Billing_Address",
                                      defaultBilling?.Address_Text || "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // ===================================================
                                    // PHONE → MASTER
                                    // ===================================================

                                    setValue(
                                      "Phone_Number",
                                      matchedParty.Phone_Number || "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // ===================================================
                                    // THIS PARTY IS NOW COMMITTED
                                    // ===================================================

                                    committedPartyNameRef.current =
                                      matchedParty.Party_Name;
                                  }

                                  setCurrentPartyDetails(matchedParty);

                                } else {

                                  // =====================================================
                                  // NO EXACT PARTY MATCH / EMPTY PARTY
                                  // =====================================================

                                  committedPartyNameRef.current = "";

                                  setValue("GSTIN", "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  setValue("Billing_Name", "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  setValue("Billing_Address", "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  setValue("Phone_Number", "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  setBillingNameManuallyEntered(false);

                                  setCurrentPartyDetails(null);
                                }

                                setOpen(false);
                              }, 150);
                            }}

                            placeholder="Search By Name/Phone"

                            className="w-full outline-none py-1 px-2 text-gray-900"

                            style={{
                              marginBottom: 0,
                              marginTop: "4px",
                              border: "none",
                              borderBottom: "none",
                              height: "2rem",
                            }}
                          />

                          <div className="w-10"></div>

                          <span className="absolute right-0 px-2 top-1/3 text-gray-700">
                            ▼
                          </span>
                        </div>

                        {/* =========================
        PARTY DROPDOWN
       ========================= */}
                        {open && (
                          <div className="absolute z-20 flex flex-col mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">

                            {/* =========================
            ADD PARTY
           ========================= */}
                            <span
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setShowPartyModal(true);
                              }}
                              className="block px-3 py-2 text-[#4CA1AF] font-medium hover:bg-gray-100 cursor-pointer flex-shrink-0"
                              style={{
                                borderBottom: "1px solid #f3f4f6",
                              }}
                            >
                              + Add Party
                            </span>

                            {/* =========================
            VIRTUAL PARTY LIST
           ========================= */}
                            <VirtualPartyScrollList
                              //parties={selectedParty ? [selectedParty] : parties}
                              parties={parties}
                              isFetching={isPartiesFetching}
                              hasMore={partiesHasMore}
                              onLoadMore={handlePartyLoadMore}
                              scrollRef={partyScrollRef}
                              onSelectParty={(party) => {
                                partyWasCommittedRef.current = true;

                                committedPartyNameRef.current =
                                  party.Party_Name?.trim() || "";
                                const billingName =
                                  party.Billing_Name?.trim() ||
                                  (enableBillingNameOfParties
                                    ? party.Party_Name?.trim()
                                    : "");

                                setBillingNameManuallyEntered(!!billingName);

                                setValue("Billing_Name", billingName, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                //setSelectedParty(party);
                                setPartyCursor(null);   // ← add this
                                setPartySearch(party.Party_Name);

                                setValue(
                                  "Party_Name",
                                  party.Party_Name,
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );
                                setValue("Phone_Number", party.Phone_Number || "", {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                setValue(
                                  "GSTIN",
                                  party.GSTIN || "",
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );

                                const defaultBilling =
                                  party.addresses?.find(
                                    (a) =>
                                      a.Address_Type === "Billing" &&
                                      a.Is_Default
                                  );

                                setValue(
                                  "Billing_Address",
                                  defaultBilling?.Address_Text || "",
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );


                                setCurrentPartyDetails(party);

                                setOpen(false);
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* =========================
      PARTY ADD MODAL
     ========================= */}
                      {showPartyModal && (
                        <PartyAddModal
                          onClose={() => setShowPartyModal(false)}
                          onSave={(newParty) => {
                            committedPartyNameRef.current =
                              newParty.Party_Name?.trim() || "";

                            partyWasCommittedRef.current = true;
                            setPartySearch(newParty.Party_Name);
                            setPartyCursor(null);   // ← add this
                            setValue(
                              "Party_Name",
                              newParty.Party_Name,
                              {
                                shouldValidate: true,
                                shouldDirty: true,
                              }
                            );

                            setValue(
                              "GSTIN",
                              newParty.GSTIN || "",
                              {
                                shouldValidate: true,
                                shouldDirty: true,
                              }
                            );
                            //setBillingNameManuallyEntered(false);
                            //setPartyMatched(true);

                            // setBillingNameManuallyEntered(
                            //   !!newParty.Billing_Name?.trim()
                            // );
                            // setValue(
                            //   "Billing_Name",
                            //   newParty.Billing_Name || "",
                            //   {
                            //     shouldValidate: true,
                            //     shouldDirty: true,
                            //   }
                            // );
                            const billingName =
                              newParty.Billing_Name?.trim() ||
                              (enableBillingNameOfParties
                                ? newParty.Party_Name?.trim()
                                : "");

                            setBillingNameManuallyEntered(!!billingName);

                            setValue("Billing_Name", billingName, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });

                            setCurrentPartyDetails(newParty);

                            setShowPartyModal(false);
                          }}
                        />
                      )}

                      {/* =========================
      VALIDATION ERROR
     ========================= */}
                      {saleMode === "Credit" && errors?.Party_Name && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors?.Party_Name?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="whitespace-nowrap active">
                        Phone Number
                        {/* {saleMode === "Cash" ? "Billing Name (Optional)" : "Billing Name"} */}
                      </span>
                      <input
                        type="text"
                        id="Phone_Number"
                        maxLength={10}
                        {...register("Phone_Number")}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");

                          setValue("Phone_Number", value, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                        }}
                        placeholder="Phone Number"
                        className="w-full outline-none border-b-2 text-gray-900"
                        style={{ marginBottom: 0 }}
                      />
                      {errors?.Phone_Number && (
                        <p className="text-red-500 text-xs">{errors?.Phone_Number?.message}</p>
                      )}
                    </div>



                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">





                    {/* {currentPartyDetails?.Party_Name !== "Cash Sale" && (<div className="flex flex-col gap-2 self-start">

                      <span className="whitespace-nowrap active">GSTIN</span>
                      <input
                        type="text"
                        id="GSTIN"
                        value={showGSTIN || ""}
                        {...register("GSTIN")}
                        placeholder="GSTIN"
                        className="w-full outline-none border-b-2 text-gray-900"
                        style={{ marginBottom: 0 }}
                        readOnly
                      />
                    </div>)} */}
                    {/* {currentPartyDetails?.Party_Name !== "Cash Sale" && ( */}
                    {showBillingName && (
                      <div className="flex flex-col gap-2">
                        <span className="whitespace-nowrap active">
                          Billing Name
                        </span>

                        <input
                          type="text"
                          id="Billing_Name"
                          {...register("Billing_Name")}
                          placeholder="Billing Name"
                          onChange={(e) => {
                            setValue("Billing_Name", e.target.value, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });

                            setBillingNameManuallyEntered(true);
                          }}
                          className="w-full outline-none border-b-2 text-gray-900"
                          style={{ marginBottom: 0 }}
                        />


                      </div>
                    )}
                    {/* {errors?.GSTIN && (
                    <p className="text-red-500 text-xs sm:pl-[142px]">{errors?.GSTIN?.message}</p>
                  )} */}
                    {/* ── ROW 2: Billing Address + GSTIN ── */}
                    {/* {currentPartyDetails?.Party_Name !== "Cash Sale" && (
                    <div >

                    
                      <div className="flex flex-col gap-2">
                        <span className="active">Billing Address</span>
                        <textarea
                          {...register("Billing_Address")}
                          rows={5}
                          placeholder="Billing Address"
                          className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none resize-none focus:border-blue-500"
                          style={{ minHeight: "80px" }}
                        />

                      
                        {watch("Billing_Address") && currentPartyDetails && (
                          <div className="flex justify-end gap-3 mt-1">
                            <button
                              type="button"
                              onClick={() =>
                                setValue("Billing_Address", "", {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                })
                              }
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#ef4444",
                                cursor: "pointer",
                                fontSize: 13,
                              }}
                            >
                              Remove
                            </button>

                            <button
                              type="button"
                              onClick={() => setShowEditPartyModal(true)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#4CA1AF",
                                cursor: "pointer",
                                fontSize: 13,
                                fontWeight: 500,
                              }}
                            >
                              Change
                            </button>
                          </div>
                        )}

                       
                        {!watch("Billing_Address") && currentPartyDetails && (
                          <div className="flex justify-end mt-1">
                            <button
                              type="button"
                              onClick={() => setShowEditPartyModal(true)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#4CA1AF",
                                cursor: "pointer",
                                fontSize: 13,
                                fontWeight: 500,
                              }}
                            >
                              Select Billing Address
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  )} */}
                    {currentPartyDetails?.Party_Name !== "Cash Sale" && (
                      <div>
                        {/* Billing Address */}
                        <div className="flex flex-col gap-2">
                          <span className="active">Billing Address</span>

                          {(() => {
                            // 🔹 check if party has ANY billing address saved
                            const hasPartyBillingAddress = currentPartyDetails?.addresses?.some(
                              (addr) => addr.Address_Type === "Billing"
                            );

                            return (
                              <textarea
                                {...register("Billing_Address")}
                                rows={5}
                                placeholder="Billing Address"
                                readOnly={hasPartyBillingAddress}   // 🔹 readonly if party has a saved address
                                // onClick={() => {
                                //   if (hasPartyBillingAddress) {
                                //     setShowEditPartyModal(true);   // clicking a readonly field opens the modal too
                                //   }
                                // }}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none resize-none"
                                style={{
                                  minHeight: "80px",
                                  backgroundColor: hasPartyBillingAddress ? "#f9fafb" : "white",
                                  cursor: hasPartyBillingAddress ? "pointer" : "text",
                                }}
                              />
                            );
                          })()}

                          {/* Address has content — show Remove / Change (only when party HAS a saved address) */}
                          {watch("Billing_Address") &&
                            currentPartyDetails?.addresses?.some((a) => a.Address_Type === "Billing") && (
                              <div className="flex justify-end gap-3 mt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setValue("Billing_Address", "", {
                                      shouldDirty: true,
                                      shouldValidate: true,
                                    })
                                  }
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#ef4444",
                                    cursor: "pointer",
                                    fontSize: 13,
                                  }}
                                >
                                  Remove
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setShowEditPartyModal(true)}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#4CA1AF",
                                    cursor: "pointer",
                                    fontSize: 13,
                                    fontWeight: 500,
                                  }}
                                >
                                  Change
                                </button>
                              </div>
                            )}

                          {/* Address was just removed OR party has a saved address but field is empty
                            — offer to pick one from the party */}
                          {!watch("Billing_Address") &&
                            currentPartyDetails?.addresses?.some((a) => a.Address_Type === "Billing") && (
                              <div className="flex justify-end mt-1">
                                <button
                                  type="button"
                                  onClick={() => setShowEditPartyModal(true)}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#4CA1AF",
                                    cursor: "pointer",
                                    fontSize: 13,
                                    fontWeight: 500,
                                  }}
                                >
                                  Select Billing Address
                                </button>
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                  </div>





                  {showEditPartyModal && (
                    <PartyAddModal
                      editingParty={true}
                      partyDetails={currentPartyDetails}
                      restrictedMode={true}
                      onClose={() => setShowEditPartyModal(false)}
                      onSave={(updatedParty) => {
                        const defaultBilling = updatedParty.addresses?.find(
                          (a) => a.Address_Type === "Billing" && a.Is_Default
                        );
                        setValue("Billing_Address", defaultBilling?.Address_Text || "", { shouldDirty: true, shouldValidate: true });
                        setShowEditPartyModal(false);
                      }}
                    />
                  )}

                </div>

                {/* ══════════════════ RIGHT SIDE ══════════════════ */}
                {/* <div className="flex flex-col gap-4 w-full lg:w-1/3">

                
                <div className="flex flex-col ">
                  <span className="whitespace-nowrap">Invoice Number</span>
                  <input
                    type="text"
                    id="Invoice_Number"
                    {...register("Invoice_Number")}
                    placeholder="Invoice Number"
                    readOnly
                    className="invoice-number-class outline-none text-gray-900 py-1 bg-transparent border-b-2 w-full"
                    style={{ marginBottom: 0 }}
                  />
                </div>
                {errors?.Invoice_Number && (
                  <p className="text-red-500 text-xs pl-[162px]">{errors.Invoice_Number.message}</p>
                )}

              
                <div className="flex flex-col gap-3">
                  <span className="whitespace-nowrap active">Invoice Date</span>
                  <input
                    type="date"
                    id="Invoice_Date"
                    {...register("Invoice_Date")}
                    className="invoice-date-class w-full outline-none text-gray-900 border-b-2"
                    style={{ marginBottom: 0 }}
                    min={
                      latestInvoiceNumber?.latestInvoiceInfo?.createdAt
                        ? new Date(latestInvoiceNumber?.latestInvoiceInfo?.createdAt).toISOString().split("T")[0]
                        : ""
                    }
                  />
                </div>
                {errors?.Invoice_Date && (
                  <p className="text-red-500 text-xs pl-[162px]">{errors?.Invoice_Date?.message}</p>
                )}

                
                    {enablePlaceOfSupply && (
  <div className="flex flex-col gap-3">
    <span className="whitespace-nowrap active">
      State of Supply
    </span>

    <select
      id="stateOfSupply"
      className="validate w-full border-b-2"
      style={{ marginBottom: 0 }}
      {...register("State_Of_Supply")}
    >
      <option value="">
        Select State
      </option>

      {states.map((state) => (
        <option
          key={state}
          value={state}
        >
          {state}
        </option>
      ))}
    </select>
  </div>
)}
              </div> */}
                {/* //flex flex-col gap-4 w-full lg:w-1/3 */}
                <div className="flex flex-col gap-6 w-full lg:w-1/3 ">

                  {/* Invoice Number */}

                  <div className="flex items-center w-full gap-3">
                    <span
                      className="whitespace-nowrap"
                      style={{
                        flexShrink: 0,
                      }}
                    >
                      Invoice Number
                    </span>

                    {/* Prefix Dropdown */}
                    <div className="relative flex-shrink-0">
                      <select
                        value={selectedSalePrefix}
                        onChange={async (e) => {
                          const prefix = e.target.value;

                          setSelectedSalePrefix(prefix);

                          try {
                            // Fetch the next invoice number only when
                            // the prefix is changed.
                            const response =
                              await getLatestInvoiceNumber(
                                prefix,
                                false
                              ).unwrap();
                            setLatestInvoiceNumber(response);
                            const number =
                              response?.newInvoiceNumber;

                            if (
                              number === undefined ||
                              number === null
                            ) {
                              return;
                            }

                            const numberString =
                              String(number);

                            // ---------------------------------------------
                            // Store prefix separately
                            // ---------------------------------------------
                            setValue(
                              "Invoice_Number_Prefix",
                              prefix,
                              {
                                shouldValidate: true,
                                shouldDirty: true,
                              }
                            );

                            // ---------------------------------------------
                            // Store numeric value separately
                            // ---------------------------------------------
                            setValue(
                              "Invoice_Number_Value",
                              numberString,
                              {
                                shouldValidate: true,
                                shouldDirty: true,
                              }
                            );

                            // ---------------------------------------------
                            // Store combined invoice number
                            // for existing/legacy backend logic
                            // ---------------------------------------------
                            setValue(
                              "Invoice_Number",
                              `${prefix === "None"
                                ? ""
                                : prefix
                              }${numberString}`,
                              {
                                shouldValidate: true,
                                shouldDirty: true,
                              }
                            );
                          } catch (error) {
                            console.error(
                              "Failed to get latest invoice number:",
                              error
                            );
                          }
                        }}
                        className="py-1 border-b-2 border-gray-300"
                        style={{
                          marginBottom: 0,
                          minWidth: "100px",
                          height: "32px",
                          border: "1px solid #ccc",
                        }}
                      >
                        {salePrefixes.map((prefix) => (
                          <option
                            key={prefix.id}
                            value={prefix.prefix_name}
                          >
                            {prefix.prefix_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Invoice Number - NOT EDITABLE */}
                    <input
                      type="text"
                      id="Invoice_Number"
                      value={watch("Invoice_Number_Value") || ""}
                      placeholder="Invoice Number"
                      readOnly
                      className="invoice-number-class outline-none text-gray-900 py-1 bg-transparent border-b-2 flex-1 min-w-0"
                      style={{
                        marginBottom: 0,
                        height: "1rem",
                        cursor: "default",
                      }}
                    />
                  </div>

                  {errors?.Invoice_Number && (
                    <p className="text-red-500 text-xs pl-[140px]">
                      {errors.Invoice_Number.message}
                    </p>
                  )}

                  {/* Invoice Date */}
                  <div className="flex items-center w-full gap-3">
                    <span
                      className="whitespace-nowrap"
                      style={{
                        //width: "50%",
                        flexShrink: 0,
                      }}
                    >
                      Invoice Date
                    </span>

                    <input
                      type="date"
                      id="Invoice_Date"
                      {...register("Invoice_Date")}
                      className="invoice-date-class w-full outline-none text-gray-900 border-b-2"
                      style={{ marginBottom: 0, height: "1rem" }}
                      min={
                        latestInvoiceNumber?.latestInvoiceInfo?.createdAt
                          ? new Date(
                            latestInvoiceNumber?.latestInvoiceInfo?.createdAt
                          )
                            .toISOString()
                            .split("T")[0]
                          : ""
                      }
                    />
                  </div>

                  {errors?.Invoice_Date && (
                    <p className="text-red-500 text-xs pl-[140px]">
                      {errors?.Invoice_Date?.message}
                    </p>
                  )}

                  <div className="flex items-center w-full gap-3">
                    <span
                      className="whitespace-nowrap"
                      style={{
                        //width: "50%",
                        flexShrink: 0,
                      }}
                    >
                      Delivery Date
                    </span>

                    <input
                      type="date"
                      id="Delivery_Date"
                      {...register("Delivery_Date")}
                      className="invoice-date-class w-full outline-none text-gray-900 border-b-2"
                      style={{ marginBottom: 0, height: "1rem" }}
                      min={
                        latestInvoiceNumber?.latestInvoiceInfo?.createdAt
                          ? new Date(
                            latestInvoiceNumber?.latestInvoiceInfo?.createdAt
                          )
                            .toISOString()
                            .split("T")[0]
                          : ""
                      }
                    />
                  </div>

                  {errors?.Delivery_Date && (
                    <p className="text-red-500 text-xs pl-[140px]">
                      {errors?.Delivery_Date?.message}
                    </p>
                  )}

                  {/* State of Supply */}
                  {enablePlaceOfSupply && (
                    <div className="flex items-center w-full gap-3">
                      <span
                        className="whitespace-nowrap"
                        style={{
                          //width: "50%",
                          flexShrink: 0,
                        }}
                      >
                        State of Supply
                      </span>

                      <select
                        id="stateOfSupply"
                        className="validate w-full border-b-2"
                        style={{ marginBottom: 0 }}
                        {...register("State_Of_Supply")}
                      >
                        <option value="">
                          Select State
                        </option>

                        {states.map((state) => (
                          <option
                            key={state}
                            value={state}
                          >
                            {state}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                </div>

              </div>







              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5 p-2">

                {/* Category Dropdown */}



                <div className="relative" ref={dropdownRef}>
                  <span className="block mb-1">
                    Category <span className="text-red-500">*</span>
                  </span>

                  <input
                    type="text"
                    value={categorySearch}
                    onClick={() => setCategoryOpen((prev) => !prev)}
                    onChange={(e) => {
                      setCategorySearch(e.target.value);
                      setCategoryOpen(true);
                    }}
                    placeholder="Search category"
                    className="w-full h-[38px] outline-none border-b-2 border-gray-300 text-gray-900"
                  />

                  {categoryOpen && (
                    <div
                      className="absolute z-30 w-full bg-white border border-gray-300 rounded-md shadow-lg"
                      style={{ minWidth: "32rem" }}
                    >
                      {/* Add Category */}
                      <div
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setShowModal(true);
                          setCategoryOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 cursor-pointer"
                        style={{
                          borderBottom: "1px solid #e5e7eb",
                          color: "#4CA1AF",
                          fontWeight: 600,
                          fontSize: 13,
                          backgroundColor: "#fff",
                        }}
                      >
                        <span style={{ fontSize: 17, lineHeight: 1 }}>⊕</span>
                        Add Category
                      </div>

                      {/* Column Header */}
                      <div
                        className="grid text-xs font-semibold bg-gray-100 border-b"
                        style={{
                          gridTemplateColumns: "40% 30% 30%",
                        }}
                      >
                        <div className="px-3 py-2">CATEGORY</div>
                        <div className="px-3 py-2">HUID CHARGES</div>
                        <div className="px-3 py-2">RATE PER GRAM</div>
                      </div>

                      {/* Category Rows */}
                      <div
                        style={{
                          maxHeight: 240,
                          overflowY: "auto",
                        }}
                      >
                        {(categories || [])
                          .filter((cat) =>
                            String(cat?.Item_Category || "")
                              .toLowerCase()
                              .includes(categorySearch.toLowerCase())
                          )
                          .length === 0 ? (
                          <div className="px-3 py-2 text-gray-400 text-center text-sm">
                            No Category found
                          </div>
                        ) : (
                          (categories || [])
                            .filter((cat) =>
                              String(cat?.Item_Category || "")
                                .toLowerCase()
                                .includes(categorySearch.toLowerCase())
                            )
                            .map((cat, index) => (
                              <div
                                key={cat.id || index}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  handleSelect(cat);
                                }}
                                className="grid hover:bg-gray-100 cursor-pointer text-sm"
                                style={{
                                  gridTemplateColumns: "40% 30% 30%",
                                  height: 44,
                                  alignItems: "center",
                                }}
                              >
                                <div className="px-3 truncate">
                                  {cat.Item_Category}
                                </div>

                                <div className="px-3 text-gray-600">
                                  {cat.HUID_Charges ?? 0}
                                </div>

                                <div className="px-3 text-gray-600">
                                  {cat.Rate_Per_Gram ?? 0}
                                </div>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  )}

                  <input
                    type="hidden"
                    {...register("Sale_Category")}
                  />
                </div>



                {/* HUID Charges */}
                <div>
                  <span className="block mb-1">HUID Charges</span>

                  <input
                    type="number"
                    {...register("Huid_Charges_Amount")}
                    placeholder="Enter HUID charges"
                    className="w-full h-[38px] outline-none border-b-2 border-gray-300 text-gray-900"
                  />
                </div>

                {/* Rate Per Gram */}
                <div>
                  <span className="block mb-1">Rate Per Gram</span>

                  <input
                    type="number"
                    {...register("Sale_Per_Unit_Price")}
                    placeholder="Enter rate per gram"
                    className="w-full h-[38px] outline-none border-b-2 border-gray-300 text-gray-900"
                  />
                </div>

              </div>


              {/* ADD CATEGORY MODAL */}
              {showModal && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0,0,0,0.4)",
                    backdropFilter: "blur(4px)",
                    zIndex: 100,
                  }}
                  onClick={() => setShowModal(false)}
                >
                  <div
                    className="bg-white p-6 rounded-lg shadow-lg w-96 relative"
                    onClick={(e) => e.stopPropagation()}
                  >

                    {/* Close Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setNewCategory("");
                      }}
                      style={{ backgroundColor: "transparent" }}
                      className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                    >
                      ✕
                    </button>

                    <h4 className="text-lg font-semibold mb-4">
                      Add New Category
                    </h4>

                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
                      placeholder="Enter category name"
                      style={{ marginBottom: 0 }}
                    />

                    <div className="flex justify-end gap-3 mt-4">

                      <button
                        type="button"
                        style={{ backgroundColor: "lightgray" }}
                        onClick={() => {
                          setShowModal(false);
                          setNewCategory("");
                        }}
                        className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleAddCategory}
                        style={{ backgroundColor: "#4CA1AF" }}
                        className="px-4 py-2 rounded-md bg-[#4CA1AF] text-white hover:bg-[#5c52d4]"
                      >
                        Add
                      </button>

                    </div>
                  </div>
                </div>
              )}


              {/* ADD CATEGORY MODAL */}
              {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">

                  <div className="bg-white w-full max-w-md rounded-lg shadow-xl">

                    {/* Modal Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b">
                      <h2 className="text-lg font-semibold text-gray-800">
                        Add Category
                      </h2>

                      <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          setNewCategory("");
                        }}
                        className="text-gray-500 hover:text-gray-800 text-2xl leading-none"
                      >
                        &times;
                      </button>
                    </div>

                    {/* Modal Body */}
                    <div className="p-5">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category Name
                      </label>

                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Enter category name"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        autoFocus
                      />
                    </div>

                    {/* Modal Footer */}
                    <div className="flex justify-end gap-3 px-5 py-4 border-t">

                      <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          setNewCategory("");
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleAddCategory}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Add Category
                      </button>

                    </div>
                  </div>
                </div>
              )}



              <div className="table-responsive table-desi mt-4">
                <table className="table table-hover">
                  <thead>
                    <tr>




                      <th>
                        Sl No.
                      </th>
                      {/* <th>Category</th> */}
                      <th>Item</th>
                      {enableHSNCode && <th>Item_HSN</th>}

                      <th>Item_Purity</th>
                      {/* {showMRP && <th>MRP</th>} */}

                      {/* {showMRP && calculateSalePriceFromMRP && (
                        <th>Discount On MRP (%)</th>
                      )} */}
                      <th>Qty</th>
                      {/* {showFreeQuantity && <th>Free Qty</th>} */}
                      <th>Unit</th>
                      <th>Price/Unit</th>
                      {/* <th>Discount</th> */}
                      {/* <th>Tax</th>
                      <th>Tax Amount</th> */}
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody
                  //style={{ maxHeight: "10rem", overflowY: "scroll", backgroundColor: "#f1f1f19d" }}
                  >
                    {fields.map((field, i) => (
                      <tr key={field.id} >
                        {/* Action + Serial Number */}
                        <td style={{ padding: "0px", width: "5%", textAlign: "center", verticalAlign: "middle" }}>
                          <div
                            className="flex align-center justify-center text-center gap-2"
                            style={{ whiteSpace: "nowrap" }}
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(i)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "red",
                                cursor: "pointer",
                              }}
                            >
                              🗑
                            </button>
                            <span>{i + 1}</span>
                          </div>
                        </td>


                        {/* <td style={{ padding: "0px", width: "10%", position: "relative" }}>
                          <Controller
                            control={control}
                            name={`items.${i}.Item_Category`}
                            defaultValue="All"
                            render={({ field }) => (
                              <select
                                {...field}
                                className="form-select"
                                style={{ width: "100%", fontSize: "12px" }}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value === "__ADD_CATEGORY__") {
                                    setShowModal(true);
                                    return; // don't commit this as the selected value
                                  }
                                  field.onChange(value);
                                }}
                              >
                                <option value="All">All</option>
                                <option value="__ADD_CATEGORY__">➕ Add Category</option>
                                {categories?.map((cat) => (
                                  <option key={cat.Category_Id} value={cat.Item_Category}>
                                    {cat.Item_Category}
                                  </option>
                                ))}
                              </select>
                            )}
                          />

                          {showModal && (
                            <div
                              style={{
                                position: "fixed", inset: 0, display: "flex",
                                alignItems: "center", justifyContent: "center",
                                backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 30,
                              }}
                            >
                              <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative">
                                <button
                                  type="button"
                                  onClick={() => setShowModal(false)}
                                  style={{ backgroundColor: "transparent" }}
                                  className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                                >
                                  ✕
                                </button>
                                <h4 className="text-lg font-semibold mb-4">Add New Category</h4>
                                <input
                                  type="text"
                                  value={newCategory}
                                  onChange={(e) => setNewCategory(e.target.value)}
                                  className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-[#4CA1AF]"
                                  placeholder="Enter category name"
                                />
                                <div className="flex justify-end gap-3">
                                  <button type="button" onClick={() => setShowModal(false)} style={{ backgroundColor: "lightgray" }} className="px-4 py-2 rounded-md">
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const created = await handleAddCategory(); // should return the created category object
                                      if (created?.Item_Category) {
                                        setValue(`items.${i}.Item_Category`, created.Item_Category, { shouldValidate: true });
                                      }
                                      setShowModal(false);
                                    }}
                                    style={{ backgroundColor: "#4CA1AF" }}
                                    className="px-4 py-2 rounded-md text-white"
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </td> */}



                        <td
                          style={{
                            padding: "0px",
                            width: "25%",
                            position: "relative",
                          }}
                        // style={{ padding: "0px", width: "18%", position: "relative" }}
                        >
                          <div ref={(el) => (itemRefs.current[i] = el)}> {/* ✅ attach ref */}
                            <input
                              type="text"
                              value={rows[i]?.itemSearch || ""}

                              onChange={(e) => {
                                const typedValue = e.target.value;
                                setActiveItemRow(i);
                                setItemCursor(null);
                                handleRowChange(i, "itemSearch", typedValue);

                                handleRowChange(i, "CategoryOpen", false);
                                handleRowChange(i, "unitOpen", false);

                                setValue(
                                  `items.${i}.Item_Name`,
                                  typedValue,
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );


                              }}

                              onBlur={() => {
                                setTimeout(async () => {
                                  const typedValue =
                                    rows[i]?.itemSearch?.trim() || "";

                                  if (!typedValue) {
                                    handleRowChange(i, "itemOpen", false);
                                    return;
                                  }
                                  const currentRow = itemsValues[i] || {};
                                  const committedItemId = committedItemRef.current[i] || "";

                                  try {
                                    // =====================================================
                                    // EXACT ITEM LOOKUP FROM BACKEND
                                    // =====================================================

                                    const response = await getItemByName(typedValue).unwrap();

                                    const matchedItem = response?.item;

                                    // =====================================================
                                    // NO EXACT ITEM FOUND
                                    // =====================================================

                                    // if (!matchedItem?.Item_Id) {
                                    //   committedItemRef.current[i] = "";

                                    //   setValue(`items.${i}.Item_Id`, "", {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });

                                    //   // setValue(`items.${i}.Item_Category`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });

                                    //   setValue(`items.${i}.Item_HSN`, "", {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });
                                    //   setValue(`items.${i}.Item_Purity`, "", {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });

                                    //   // setValue(`items.${i}.Sale_Price`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   // const selectedUnit =
                                    //   //   currentRow.Item_Unit ||
                                    //   //   rows[i]?.Primary_Unit ||
                                    //   //   "";

                                    //   const categoryRatePerGram = getValues("Sale_Price");

                                    //   const newItemSalePrice = getCategorySalePerUnitPrice(
                                    //     categoryRatePerGram,
                                    //     selectedUnit
                                    //   );

                                    //   setValue(`items.${i}.Sale_Price`, newItemSalePrice, {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });

                                    //   baseSalePriceRef.current[i] =Number(newItemSalePrice) || 0;

                                    //   //baseSaleUnitRef.current[i] = selectedUnit;
                                    //   // setValue(`items.${i}.Discount_On_Purchase_Price`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });

                                    //   // setValue(`items.${i}.Discount_Type_On_Purchase_Price`, "Percentage", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   // setValue(`items.${i}.Tax_Amount`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   setValue(`items.${i}.Amount`, "", {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });

                                    //   // setValue(`items.${i}.Tax_Type`, "None", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });

                                    //   // setValue(`items.${i}.MRP`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   // setValue(`items.${i}.Discount_On_Sale_Price`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   // setValue(`items.${i}.Discount_Type_On_Sale_Price`, "Percentage",
                                    //   //   {
                                    //   //     shouldValidate: true,
                                    //   //     shouldDirty: true,
                                    //   //   });

                                    //   // setValue(`items.${i}.Item_Unit`, "", {
                                    //   //   shouldValidate: true,
                                    //   //   shouldDirty: true,
                                    //   // });
                                    //   // setRows((prev) => {
                                    //   //   const updated = [...prev];

                                    //   //   updated[i] = {
                                    //   //     ...updated[i],
                                    //   //     Purchase_Price: "",
                                    //   //     Tax_Amount: "",
                                    //   //   };

                                    //   //   return updated;
                                    //   // });

                                    //   handleRowChange(i, "isExistingItem", false);
                                    //   handleRowChange(i, "Primary_Unit", null);
                                    //   handleRowChange(i, "Secondary_Unit", null);
                                    //   handleRowChange(i, "Available_Units", []);
                                    //   handleRowChange(i, "itemOpen", false);

                                    //   return;
                                    // }
                                    if (!matchedItem?.Item_Id) {
                                      committedItemRef.current[i] = "";

                                      setValue(`items.${i}.Item_Id`, "", {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      });

                                      setValue(`items.${i}.Item_HSN`, "", {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      });

                                      setValue(`items.${i}.Item_Purity`, "", {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      });

                                      // Do not modify Item_Unit or Sale_Price here.
                                      // Preserve their existing values.

                                      // setValue(`items.${i}.Amount`, "", {
                                      //   shouldValidate: true,
                                      //   shouldDirty: true,
                                      // });

                                      handleRowChange(i, "isExistingItem", false);
                                      handleRowChange(i, "Primary_Unit", null);
                                      handleRowChange(i, "Secondary_Unit", null);
                                      handleRowChange(i, "Available_Units", []);
                                      handleRowChange(i, "itemOpen", false);

                                      return;
                                    }
                                    const isSameCommittedItem =
                                      committedItemId &&
                                      String(committedItemId) === String(matchedItem?.Item_Id);

                                    // masterMrpDiscountRef.current[i] =
                                    //   Number(matchedItem?.Discount_On_MRP_For_Sale) > 0
                                    //     ? Number(matchedItem.Discount_On_MRP_For_Sale)
                                    //     : "";

                                    // =====================================================
                                    // MASTER MRP
                                    // =====================================================

                                    // const masterMRP =
                                    //   Number(matchedItem.MRP) > 0
                                    //     ? matchedItem.MRP
                                    //     : "";
                                    // const resolvedMRP =
                                    //   isSameCommittedItem
                                    //     ? currentRow.MRP ?? ""
                                    //     : showMRP
                                    //       ? masterMRP
                                    //       : "";

                                    // =====================================================
                                    // MASTER MRP DISCOUNT
                                    // =====================================================

                                    // const masterMRPDiscount =
                                    //   Number(
                                    //     matchedItem.Discount_On_MRP_For_Sale
                                    //   ) > 0
                                    //     ? matchedItem.Discount_On_MRP_For_Sale
                                    //     : "";

                                    // =====================================================
                                    // SALE PRICE
                                    //
                                    // IF MRP > 0:
                                    //     calculate from MRP - MRP discount
                                    //
                                    // IF MRP is 0/null:
                                    //     use master's Sale_Price
                                    // =====================================================

                                    // const calculatedMasterSalePrice =
                                    //   calculateSalePriceFromMRP && Number(masterMRP) > 0
                                    //     ? (
                                    //       Number(masterMRP) -
                                    //       (
                                    //         Number(masterMRP) *
                                    //         Number(masterMRPDiscount || 0)
                                    //       ) / 100
                                    //     ).toFixed(2)
                                    //     : (
                                    //       matchedItem.Sale_Price ?? ""
                                    //     );

                                    // const resolvedSalePrice =
                                    //   isSameCommittedItem
                                    //     ? currentRow.Sale_Price ?? ""
                                    //     : calculatedMasterSalePrice;
                                    // const resolvedSalePrice =currentRow.Sale_Price ?? ""
                                    // const selectedUnit = isSameCommittedItem
                                    //   ? currentRow.Item_Unit || ""
                                    //   : matchedItem.Primary_Unit || "";
                                    const selectedUnit = isSameCommittedItem
                                      ? currentRow.Item_Unit || ""
                                      : "";

                                    const resolvedSalePrice = isSameCommittedItem
                                      ? currentRow.Sale_Price ?? ""
                                      : "";
                                    // const categoryRatePerGram = getValues("Sale_Price");

                                    // const resolvedSalePrice = getCategorySalePerUnitPrice(
                                    //   categoryRatePerGram,
                                    //   selectedUnit
                                    // );

                                    // =====================================================
                                    // MASTER SALE PRICE DISCOUNT
                                    // =====================================================

                                    // const masterSaleDiscount =
                                    //   Number(
                                    //     matchedItem.Discount_On_Sale_Price
                                    //   ) > 0
                                    //     ? matchedItem.Discount_On_Sale_Price
                                    //     : "";

                                    // =====================================================
                                    // MASTER SALE PRICE DISCOUNT TYPE
                                    // =====================================================

                                    // const masterSaleDiscountType =
                                    //   Number(
                                    //     matchedItem.Discount_On_Sale_Price
                                    //   ) > 0
                                    //     ? (
                                    //       matchedItem
                                    //         .Discount_Type_On_Sale_Price ||
                                    //       "Percentage"
                                    //     )
                                    //     : "Percentage";

                                    // const resolvedSaleDiscount =
                                    //   isSameCommittedItem
                                    //     ? currentRow.Discount_On_Sale_Price ?? ""
                                    //     : masterSaleDiscount;

                                    // const resolvedSaleDiscountType =
                                    //   isSameCommittedItem
                                    //     ? currentRow.Discount_Type_On_Sale_Price || "Percentage"
                                    //     : masterSaleDiscountType;

                                    const resolvedSaleDiscount = currentRow.Discount_On_Sale_Price ?? ""


                                    const resolvedSaleDiscountType = currentRow.Discount_Type_On_Sale_Price || "Percentage"

                                    committedItemRef.current[i] = matchedItem.Item_Id;
                                    // =====================================================
                                    // UPDATE REACT ROW
                                    // =====================================================

                                    setRows((prev) => {
                                      const updated = [...prev];

                                      updated[i] = {
                                        ...updated[i],

                                        // ==========================================
                                        // ITEM
                                        // ==========================================

                                        itemSearch:
                                          matchedItem.Item_Name || "",

                                        Item_Id:
                                          matchedItem.Item_Id || "",

                                        //Item_Category:matchedItem.Item_Category || "",

                                        Item_HSN:
                                          matchedItem.Item_HSN || "",
                                        Item_Purity:
                                          matchedItem.Item_Purity || "",

                                        //categorySearch:matchedItem.Item_Category || "",

                                        isExistingItem: true,

                                        isHSNLocked: false,

                                        isUnitLocked: false,

                                        itemOpen: false,

                                        // ==========================================
                                        // MASTER UNIT INFORMATION
                                        // ==========================================

                                        Primary_Unit:
                                          matchedItem.Primary_Unit || null,

                                        Primary_Unit_Id:
                                          matchedItem.Primary_Unit_Id || null,

                                        Secondary_Unit:
                                          matchedItem.Secondary_Unit || null,

                                        Secondary_Unit_Id:
                                          matchedItem.Secondary_Unit_Id || null,

                                        Conversion_Rate:
                                          matchedItem.Conversion_Rate ?? null,

                                        Available_Units:
                                          Array.isArray(
                                            matchedItem.Available_Units
                                          )
                                            ? matchedItem.Available_Units
                                            : [],

                                        // ==========================================
                                        // MASTER SALE DISCOUNT
                                        // ==========================================

                                        // Discount_On_Sale_Price:masterSaleDiscount,

                                        // Discount_Type_On_Sale_Price:masterSaleDiscountType,
                                        Discount_On_Sale_Price:
                                          resolvedSaleDiscount,

                                        Discount_Type_On_Sale_Price:
                                          resolvedSaleDiscountType,
                                        // Discount_On_Sale_Price: currentRow.Discount_On_Sale_Price ??
                                        //   "",

                                        // // ✅ add_purchase_items
                                        // Discount_Type_On_Sale_Price:
                                        //   currentRow.Discount_Type_On_Sale_Price ||
                                        //   "Percentage",
                                      };

                                      return updated;
                                    });

                                    // =====================================================
                                    // ITEM NAME
                                    // =====================================================

                                    setValue(
                                      `items.${i}.Item_Name`,
                                      matchedItem.Item_Name || "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // ITEM ID
                                    // =====================================================

                                    setValue(
                                      `items.${i}.Item_Id`,
                                      matchedItem.Item_Id || "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // CATEGORY
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Item_Category`,
                                    //   matchedItem.Item_Category || "",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );
                                    // setValue(
                                    //   `items.${i}.Item_Category`,
                                    //   isSameCommittedItem
                                    //     ? currentRow.Item_Category ?? ""
                                    //     : matchedItem.Item_Category || "",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // HSN
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Item_HSN`,
                                    //   matchedItem.Item_HSN || "",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );
                                    setValue(
                                      `items.${i}.Item_HSN`,

                                      isSameCommittedItem
                                        ? currentRow.Item_HSN ?? ""
                                        : matchedItem.Item_HSN || "",


                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );
                                    setValue(
                                      `items.${i}.Item_Purity`,

                                      isSameCommittedItem
                                        ? currentRow.Item_Purity ?? ""
                                        : matchedItem.Item_Purity || "",


                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // MRP FROM MASTER
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.MRP`,
                                    //   //masterMRP,
                                    //   //showMRP ? masterMRP : "",
                                    //   resolvedMRP,
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // MRP DISCOUNT FROM MASTER
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                    //   showMRP && calculateSalePriceFromMRP ? masterMRPDiscount : "",
                                    //   //masterMRPDiscount,
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // SALE PRICE
                                    //
                                    // IMPORTANT:
                                    //
                                    // MRP > 0
                                    //     => calculated Sale Price
                                    //
                                    // MRP <= 0
                                    //     => matchedItem.Sale_Price
                                    //
                                    // NEVER blindly use matchedItem.Sale_Price
                                    // when MRP exists.
                                    // =====================================================

                                    setValue(
                                      `items.${i}.Sale_Price`,
                                      resolvedSalePrice,
                                      //calculatedMasterSalePrice,
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // SALE PRICE DISCOUNT FROM MASTER
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Discount_On_Sale_Price`,
                                    //   //masterSaleDiscount,
                                    //   resolvedSaleDiscount,
                                    //   //currentRow.Discount_On_Sale_Price ?? "",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // SALE PRICE DISCOUNT TYPE FROM MASTER
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Discount_Type_On_Sale_Price`,
                                    //   //masterSaleDiscountType,
                                    //   resolvedSaleDiscountType,
                                    //   //currentRow.Discount_Type_On_Sale_Price || "Percentage",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // TAX TYPE
                                    //
                                    // Keep your existing current-row tax if present.
                                    // Otherwise use master tax if available.
                                    // Otherwise None.
                                    // =====================================================

                                    // const currentRow =
                                    //   itemsValues[i] || {};

                                    const resolvedTaxType =
                                      currentRow.Tax_Type ||
                                      matchedItem.Tax_Type ||
                                      "None";

                                    // setValue(
                                    //   `items.${i}.Tax_Type`,
                                    //   resolvedTaxType,
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // QUANTITY
                                    //
                                    // ADD SALE:
                                    // preserve whatever is currently in the row.
                                    // If empty, use 1.
                                    // =====================================================

                                    const resolvedQuantity =
                                      currentRow.Quantity || 1;

                                    setValue(
                                      `items.${i}.Quantity`,
                                      resolvedQuantity,
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // UNIT
                                    //
                                    // Existing ADD SALE behavior:
                                    // use master's Primary Unit.
                                    // =====================================================

                                    // const selectedUnit =
                                    //   matchedItem.Primary_Unit || "";
                                    // const selectedUnit =
                                    //   isSameCommittedItem
                                    //     ? currentRow.Item_Unit || ""
                                    //     : matchedItem.Primary_Unit || "";
                                    setValue(
                                      `items.${i}.Item_Unit`,
                                      selectedUnit,
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // BASE SALE PRICE / UNIT
                                    // =====================================================

                                    // baseSalePriceRef.current[i] =
                                    //   Number(calculatedMasterSalePrice) || 0;
                                    baseSalePriceRef.current[i] =
                                      Number(resolvedSalePrice) || 0;

                                    baseSaleUnitRef.current[i] = selectedUnit;


                                    // =====================================================
                                    // CLOSE ITEM DROPDOWN
                                    // =====================================================

                                    handleRowChange(
                                      i,
                                      "itemOpen",
                                      false
                                    );

                                    // =====================================================
                                    // CALCULATE ROW
                                    // =====================================================

                                    const calculatedRow = {
                                      ...currentRow,

                                      Item_Id:
                                        matchedItem.Item_Id || "",

                                      Item_Name:
                                        matchedItem.Item_Name || "",

                                      // Item_Category:matchedItem.Item_Category || "",

                                      // Item_HSN:matchedItem.Item_HSN || "",
                                      // Item_Category: isSameCommittedItem
                                      //   ? currentRow.Item_Category ?? ""
                                      //   : matchedItem.Item_Category || "",


                                      Item_HSN: isSameCommittedItem
                                        ? currentRow.Item_HSN ?? ""
                                        : matchedItem.Item_HSN || "",

                                      Item_Purity: isSameCommittedItem
                                        ? currentRow.Item_Purity ?? ""
                                        : matchedItem.Item_Purity || "",
                                      // ==============================================
                                      // IMPORTANT:
                                      // calculated Master Sale Price
                                      // ==============================================

                                      //Sale_Price:calculatedMasterSalePrice,
                                      Sale_Price: resolvedSalePrice,
                                      // ==============================================
                                      // QUANTITY
                                      // ==============================================

                                      Quantity: resolvedQuantity,

                                      // ==============================================
                                      // MASTER UNIT
                                      // ==============================================

                                      Item_Unit: selectedUnit,

                                      // ==============================================
                                      // MASTER SALE DISCOUNT
                                      // ==============================================


                                      Discount_On_Sale_Price:
                                        resolvedSaleDiscount,

                                      Discount_Type_On_Sale_Price:
                                        resolvedSaleDiscountType,
                                      // Discount_On_Sale_Price:
                                      //   currentRow.Discount_On_Sale_Price ??
                                      //   "",

                                      // // ✅ add_purchase_items
                                      // Discount_Type_On_Sale_Price:
                                      //   currentRow.Discount_Type_On_Sale_Price ||
                                      //   "Percentage",
                                      // ==============================================
                                      // TAX
                                      // ==============================================

                                      Tax_Type: resolvedTaxType,
                                    };

                                    // =====================================================
                                    // CALCULATE TAX + AMOUNT
                                    // =====================================================

                                    // const {
                                    //   Tax_Amount,
                                    //   Amount,
                                    // } = calculateRowAmount(
                                    //   calculatedRow,
                                    //   i,
                                    //   itemsValues
                                    // );

                                    const {

                                      Amount,
                                    } = calculateRowAmount(
                                      calculatedRow,
                                      i,
                                      itemsValues
                                    );

                                    // =====================================================
                                    // SET TAX AMOUNT
                                    // =====================================================

                                    // setValue(
                                    //   `items.${i}.Tax_Amount`,
                                    //   Tax_Amount,
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   }
                                    // );

                                    // =====================================================
                                    // SET AMOUNT
                                    // =====================================================

                                    setValue(
                                      `items.${i}.Amount`,
                                      Amount,
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    // =====================================================
                                    // UPDATE TOTALS
                                    // =====================================================

                                    syncTotalsAfterItemChange();

                                  }

                                  catch (err) {
                                    console.error("❌ Item name lookup failed:", err);

                                    committedItemRef.current[i] = "";

                                    setValue(`items.${i}.Item_Id`, "", {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    // setValue(`items.${i}.Item_Category`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    setValue(`items.${i}.Item_HSN`, "", {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });
                                    setValue(`items.${i}.Item_Purity`, "", {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    // setValue(`items.${i}.Purchase_Price`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.Sale_Price`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.MRP`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.Item_Unit`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.Tax_Amount`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.Amount`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });

                                    // setValue(`items.${i}.Tax_Type`, "None", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });
                                    // Clear Sale Discount for non-existing item
                                    // setValue(`items.${i}.Discount_On_Sale_Price`, "", {
                                    //   shouldValidate: true,
                                    //   shouldDirty: true,
                                    // });
                                    // setValue(`items.${i}.Discount_Type_On_Sale_Price`, "Percentage",
                                    //   {
                                    //     shouldValidate: true,
                                    //     shouldDirty: true,
                                    //   });
                                    //baseSalePriceRef.current[i] = 0;
                                    //baseSaleUnitRef.current[i] = "";

                                    handleRowChange(i, "isExistingItem", false);
                                    handleRowChange(i, "Primary_Unit", null);
                                    handleRowChange(i, "Secondary_Unit", null);
                                    handleRowChange(i, "Available_Units", []);
                                    handleRowChange(i, "itemOpen", false);
                                  }
                                }, 150);
                              }}


                              onClick={() => {
                                const currentSearch =
                                  rows[i]?.itemSearch?.trim() || "";

                                setActiveItemRow(i);
                                setItemCursor(null);

                                // IMPORTANT:
                                // Existing Edit item should be searched immediately.
                                setDebouncedSearch(currentSearch);

                                handleRowChange(i, "itemOpen", true);
                                handleRowChange(i, "unitOpen", false);
                                handleRowChange(i, "CategoryOpen", false);
                              }}

                              placeholder="Item Name"
                              className="w-full outline-none border-b-2 text-gray-900"
                            />


                            {errors?.items?.[i]?.Item_Name && (
                              <p className="text-red-500 text-xs mt-1">
                                {errors.items[i].Item_Name.message}
                              </p>
                            )}




                            {rows[i]?.itemOpen && (
                              <ItemDropdownVirtualized
                                rowIndex={i}
                                items={items?.items || []}
                                isDropdownFetching={isDropdownFetching}
                                loadMoreItems={loadMoreItems}
                                scrollRef={getDropdownScrollRef(i)}
                                // onStockWarning={(it) => {
                                //   setConfirmModal({
                                //     open: true,
                                //     item: it,
                                //     rowIndex: i,
                                //   });
                                // }}
                                onAddItemClick={() => {
                                  handleRowChange(i, "itemOpen", true);
                                  setActiveItemRow(i);
                                  setShowItemAddModal(true);
                                }}

                                onSelectItem={(it) => {
                                  // masterMrpDiscountRef.current[i] =
                                  //   Number(it.Discount_On_MRP_For_Sale) > 0
                                  //     ? Number(it.Discount_On_MRP_For_Sale)
                                  //     : "";
                                  //console.log("DROPDOWN ITEM CLICKED:", it);

                                  // =====================================================
                                  // MASTER SALE DISCOUNT
                                  // Add Sale has no existing transaction value to preserve,
                                  // so use the master discount if it is > 0.
                                  // =====================================================

                                  // const masterSaleDiscount =
                                  //   Number(it.Discount_On_Sale_Price) > 0
                                  //     ? it.Discount_On_Sale_Price
                                  //     : "";

                                  // const masterSaleDiscountType =
                                  //   Number(it.Discount_On_Sale_Price) > 0
                                  //     ? it.Discount_Type_On_Sale_Price || "Percentage"
                                  //     : "Percentage";

                                  // =====================================================
                                  // MASTER MRP + MRP DISCOUNT
                                  // =====================================================

                                  // const mrp = Number(it.MRP) || 0;
                                  // const mrpDiscount =
                                  //   Number(it.Discount_On_MRP_For_Sale) || 0;

                                  // const calculatedSalePrice =
                                  //   calculateSalePriceFromMRP && mrp > 0
                                  //     ? (mrp - (mrp * mrpDiscount) / 100).toFixed(2)
                                  //     : (it.Sale_Price || "");
                                  // const selectedUnit = it.Primary_Unit || "";

                                  // const categoryRatePerGram = getValues("Sale_Price");

                                  // const calculatedSalePrice = getCategorySalePerUnitPrice(
                                  //   categoryRatePerGram,
                                  //   selectedUnit
                                  // );

                                  // Do not automatically select the primary unit or calculate price.
                                  // Price will be calculated only when the user selects a unit.
                                  //const selectedUnit = "";
                                  const calculatedSalePrice = "";
                                  //const calculatedSalePrice = it.Sale_Price || "";

                                  // =====================================================
                                  // UPDATE ROW UI
                                  // =====================================================
                                  committedItemRef.current[i] = it.Item_Id;
                                  setRows((prev) => {
                                    const updated = [...prev];

                                    updated[i] = {
                                      ...updated[i],

                                      Item_Id: it.Item_Id || "",
                                      //Item_Category: it.Item_Category || "",
                                      Item_HSN: it.Item_HSN || "",
                                      Item_Purity: it.Item_Purity || "",
                                      categorySearch: it.Item_Category || "",

                                      isExistingItem: true,
                                      isHSNLocked: false,
                                      isUnitLocked: false,

                                      Primary_Unit: it.Primary_Unit || null,
                                      Secondary_Unit: it.Secondary_Unit || null,
                                      Conversion_Rate: it.Conversion_Rate || null,

                                      Available_Units: Array.isArray(it.Available_Units)
                                        ? it.Available_Units
                                        : [],

                                      // MASTER SALE PRICE DISCOUNT
                                      //Discount_On_Sale_Price: masterSaleDiscount,
                                      //Discount_Type_On_Sale_Price: masterSaleDiscountType,
                                    };

                                    return updated;
                                  });

                                  // =====================================================
                                  // BASIC ITEM VALUES
                                  // =====================================================

                                  handleRowChange(i, "itemSearch", it.Item_Name);
                                  handleRowChange(i, "isExistingItem", true);
                                  handleRowChange(i, "CategoryOpen", false);
                                  handleRowChange(i, "unitOpen", false);

                                  setValue(
                                    `items.${i}.Item_Id`,
                                    it.Item_Id || "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  // setValue(
                                  //   `items.${i}.Item_Category`,
                                  //   it.Item_Category || "",
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  setValue(
                                    `items.${i}.Item_Name`,
                                    it.Item_Name || "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  setValue(
                                    `items.${i}.Item_HSN`,
                                    it.Item_HSN || "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  setValue(
                                    `items.${i}.Item_Purity`,
                                    it.Item_Purity || "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  // =====================================================
                                  // MRP FROM MASTER
                                  // =====================================================

                                  // setValue(
                                  //   `items.${i}.MRP`,
                                  //   //it.MRP > 0 ? it.MRP : "",
                                  //   showMRP && Number(it.MRP) > 0 ? it.MRP : "",
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  // =====================================================
                                  // MRP DISCOUNT FROM MASTER
                                  // =====================================================

                                  // setValue(
                                  //   `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                  //   showMRP &&
                                  //     calculateSalePriceFromMRP &&
                                  //     Number(it.Discount_On_MRP_For_Sale) > 0
                                  //     ? it.Discount_On_MRP_For_Sale
                                  //     : "",
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  // =====================================================
                                  // SALE PRICE = MRP - MRP DISCOUNT
                                  // =====================================================

                                  setValue(
                                    `items.${i}.Sale_Price`,
                                    calculatedSalePrice,
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  // =====================================================
                                  // SALE PRICE DISCOUNT FROM MASTER
                                  // =====================================================

                                  // setValue(
                                  //   `items.${i}.Discount_On_Sale_Price`,
                                  //   masterSaleDiscount,
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  // setValue(
                                  //   `items.${i}.Discount_Type_On_Sale_Price`,
                                  //   masterSaleDiscountType,
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  // =====================================================
                                  // IMPORTANT:
                                  // DO NOT SET Quantity = 1
                                  // Keep whatever quantity is already in this row.
                                  // =====================================================

                                  const currentQuantity =
                                    itemsValues[i]?.Quantity || 1;

                                  setValue(
                                    `items.${i}.Quantity`,
                                    currentQuantity,
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  // =====================================================
                                  // UNIT FROM MASTER
                                  // =====================================================

                                  setValue(
                                    `items.${i}.Item_Unit`,
                                    it.Primary_Unit || "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  // =====================================================
                                  // TAX TYPE
                                  // =====================================================

                                  // setValue(
                                  //   `items.${i}.Tax_Type`,
                                  //   it.Tax_Type || "None",
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  // =====================================================
                                  // BASE PRICE / UNIT
                                  // =====================================================

                                  baseSalePriceRef.current[i] =
                                    Number(calculatedSalePrice) || 0;

                                  baseSaleUnitRef.current[i] =
                                    it.Primary_Unit || "";

                                  handleRowChange(i, "itemOpen", false);

                                  // =====================================================
                                  // CALCULATE ROW AMOUNT
                                  //
                                  // IMPORTANT:
                                  // Do NOT pass MRP here.
                                  // Only pass Sale_Price, Quantity, Sale discount, Tax etc.
                                  // =====================================================

                                  const { Amount } =
                                    calculateRowAmount(
                                      {
                                        ...itemsValues[i],

                                        Item_Id: it.Item_Id || "",
                                        Item_Name: it.Item_Name || "",

                                        Sale_Price: calculatedSalePrice,

                                        Quantity: currentQuantity,

                                        // Discount_On_Sale_Price:
                                        //   masterSaleDiscount,

                                        // Discount_Type_On_Sale_Price:
                                        //   masterSaleDiscountType,

                                        Tax_Type:
                                          it.Tax_Type || itemsValues[i]?.Tax_Type || "None",

                                        Item_Unit:
                                          it.Primary_Unit || "",
                                      },
                                      i,
                                      itemsValues
                                    );

                                  // =====================================================
                                  // SET CALCULATED VALUES
                                  // =====================================================

                                  // setValue(
                                  //   `items.${i}.Tax_Amount`,
                                  //   Tax_Amount,
                                  //   {
                                  //     shouldValidate: true,
                                  //     shouldDirty: true,
                                  //   }
                                  // );

                                  setValue(
                                    `items.${i}.Amount`,
                                    Amount,
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  syncTotalsAfterItemChange();
                                }}
                              />
                            )}



                            {/* RHF error */}

                          </div>

                        </td>

                        {/*HSN Code */}
                        {enableHSNCode && (<td style={{ padding: "0px", width: "12%" }}>
                          <input
                            type="text"
                            //readOnly
                            value={rows[i]?.Item_HSN || watch(`items.${i}.Item_HSN`) || ""}

                            placeholder="HSN Code"
                            className="w-full outline-none border-b-2 text-gray-900"
                            onChange={(e) => {
                              e.target.value = e.target.value.replace(/[^0-9]/g, "");
                              handleRowChange(i, "Item_HSN", e.target.value);
                              setValue(`items.${i}.Item_HSN`, e.target.value, { shouldValidate: true, shouldDirty: true });
                            }}
                          // readOnly={rows[i]?.isHSNLocked} // ✅ lock if item is from dropdown
                          />
                          {errors?.items?.[i]?.Item_HSN && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.items[i].Item_HSN.message}
                            </p>
                          )}
                        </td>)}
                        {/*Item_Purity */}
                        <td style={{ padding: "0px", width: "12%" }}>
                          <input
                            type="text"
                            //readOnly
                            value={rows[i]?.Item_Purity || watch(`items.${i}.Item_Purity`) || ""}

                            placeholder="Item_Purity"
                            className="w-full outline-none border-b-2 text-gray-900"
                            onChange={(e) => {

                              handleRowChange(i, "Item_Purity", e.target.value);
                              setValue(`items.${i}.Item_Purity`, e.target.value, { shouldValidate: true, shouldDirty: true });
                            }}
                          // readOnly={rows[i]?.isHSNLocked} // ✅ lock if item is from dropdown
                          />
                          {errors?.items?.[i]?.Item_Purity && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.items[i].Item_Purity.message}
                            </p>
                          )}
                        </td>
                        {/*MRP */}
                        {/* {showMRP && (
                          <td style={{ padding: "0px", width: "6%" }}>
                            <div className="d-flex align-items-center">
                              <input
                                type="text"
                                className="form-control"
                                style={{ width: "100%", marginBottom: "0px" }}
                                {...register(`items.${i}.MRP`)}
                                onChange={(e) => {
                                  let val = e.target.value;

                                  val = val.replace(/[^0-9.]/g, "");

                                  const parts = val.split(".");
                                  if (parts.length > 2) {
                                    val = parts[0] + "." + parts.slice(1).join("");
                                  }

                                  if (val.includes(".")) {
                                    const [int, dec] = val.split(".");
                                    val = int + "." + dec.slice(0, 2);
                                  }

                                  if (val === "") {
                                    setValue(`items.${i}.MRP`, "", {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    setValue(
                                      `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                      "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    return;
                                  }

                                  setValue(`items.${i}.MRP`, val, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  const mrpNum = Number(val) || 0;

                                  const discountNum =
                                    Number(masterMrpDiscountRef.current[i]) > 0
                                      ? Number(masterMrpDiscountRef.current[i])
                                      : 0;

                                  // Only restore/show MRP discount when calculation is ON
                                  if (
                                    calculateSalePriceFromMRP &&
                                    mrpNum > 0 &&
                                    discountNum > 0
                                  ) {
                                    setValue(
                                      `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                      discountNum,
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );
                                  }

                                  // Only calculate Sale Price when calculation is ON
                                  if (
                                    calculateSalePriceFromMRP &&
                                    mrpNum > 0
                                  ) {
                                    const calculatedSalePrice =
                                      mrpNum - (mrpNum * discountNum) / 100;

                                    setValue(
                                      `items.${i}.Sale_Price`,
                                      calculatedSalePrice.toFixed(2),
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );

                                    const { Tax_Amount, Amount } =
                                      calculateRowAmount(
                                        {
                                          ...itemsValues[i],
                                          Sale_Price: calculatedSalePrice.toFixed(2),
                                        },
                                        i,
                                        itemsValues
                                      );

                                    setValue(`items.${i}.Tax_Amount`, Tax_Amount, {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    setValue(`items.${i}.Amount`, Amount, {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    syncTotalsAfterItemChange();
                                  }
                                }}
                                onBlur={(e) => {
                                  if (Number(e.target.value) === 0) {
                                    e.target.value = "";

                                    setValue(`items.${i}.MRP`, "", {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    });

                                    setValue(
                                      `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                      "",
                                      {
                                        shouldValidate: true,
                                        shouldDirty: true,
                                      }
                                    );
                                  }
                                }}
                                placeholder="MRP"
                              />
                            </div>

                            {errors?.items?.[i]?.MRP && (
                              <p className="text-red-500 text-xs mt-1">
                                {errors.items[i].MRP.message}
                              </p>
                            )}
                          </td>
                        )}
                        {showMRP && calculateSalePriceFromMRP && (
                          <td style={{ padding: "0px", width: "6%" }}>
                            <div className="d-flex align-items-center">
                              <input
                                type="text"
                                className="form-control"
                                readOnly
                                style={{ width: "100%", marginBottom: "0px" }}
                                {...register(
                                  `items.${i}.Discount_On_MRP_For_Sale_Percentage`
                                )}
                              />
                            </div>
                          </td>
                        )} */}
                        {/* Quantity */}
                        <td style={{ padding: "0px", width: "8%" }}>
                          <input
                            type="text"
                            className="form-control"
                            style={{ width: "100%" }}
                            //value={watch(`items.${i}.Quantity`)?.toString() || ""}
                            {...register(`items.${i}.Quantity`)}
                            onChange={(e) => {
                              let value = e.target.value;
                              value = value
                                .replace(/[^0-9.]/g, "")
                                .replace(/(\..*)\./g, "$1");
                              //let stockQty = items?.items?.find((item) => item.Item_Name === itemsValues[i]?.Item_Name)?.Stock_Quantity || 0;
                              //console.log(stockQty);

                              // if (!itemsValues[i]?.Item_Name?.trim()) return;

                              // ✅ Clamp value
                              // let num = Number(value);

                              // if (!Number.isFinite(num) || num < 0) {
                              //   num = 0;
                              // }

                              // ✅ Update only via RHF
                              setValue(`items.${i}.Quantity`, value, { shouldValidate: true, shouldDirty: true });

                              // ✅ Recalculate row + totals
                              // const { Tax_Amount, Amount, Total_Amount, Balance_Due } =
                              //   calculateRowAmount({ ...itemsValues[i], Quantity: Number(value) || 0 }, i, itemsValues);
                              const { Amount, Total_Amount, Balance_Due } =
                                calculateRowAmount({ ...itemsValues[i], Quantity: Number(value) || 0 }, i, itemsValues);

                              //setValue(`items.${i}.Tax_Amount`, Tax_Amount, { shouldValidate: true, shouldDirty: true });
                              setValue(`items.${i}.Amount`, Amount, { shouldValidate: true, shouldDirty: true });
                              syncTotalsAfterItemChange();
                              // setValue("Total_Amount", Total_Amount, { shouldValidate: true, shouldDirty: true });
                              // setValue("Balance_Due", Balance_Due, { shouldValidate: true, shouldDirty: true });
                            }}
                            placeholder="Qty"
                          />
                          {errors?.items?.[i]?.Quantity && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.items[i].Quantity.message}
                            </p>
                          )}
                        </td>
                        {/* {showFreeQuantity && (
                          <td style={{ padding: "0px", width: "4%" }}>
                            <input
                              type="text"
                              className="form-control"
                              style={{ width: "100%" }}
                              {...register(`items.${i}.Free_Quantity`)}
                              onChange={(e) => {
                                let value = e.target.value;

                                value = value
                                  .replace(/[^0-9.]/g, "")
                                  .replace(/(\..*)\./g, "$1");

                                if (value.includes(".")) {
                                  const [whole, decimal] = value.split(".");
                                  value = `${whole}.${decimal.slice(0, 2)}`;
                                }

                                setValue(
                                  `items.${i}.Free_Quantity`,
                                  value,
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );
                              }}
                              placeholder="Free"
                            />
                          </td>
                        )} */}


                        {/* Unit */}

                        <td style={{ padding: "0px", width: "8%" }}>
                          <Controller
                            control={control}
                            name={`items.${i}.Item_Unit`}
                            render={({ field }) => {
                              const row = rows[i];
                              const availableUnits = Array.isArray(row?.Available_Units) ? row.Available_Units : [];
                              //const allUnits = availableUnits.length > 0 ? availableUnits : (Array.isArray(itemUnits) ? itemUnits : []);
                              const allUnits =
                                availableUnits.length > 0
                                  ? availableUnits
                                  : (Array.isArray(itemUnits) ? itemUnits : []);


                              const hasPrimary = !!row?.Primary_Unit;
                              const hasSecondary = !!row?.Secondary_Unit;

                              let unitsWithNone = [];

                              if (!hasPrimary && !hasSecondary) {
                                // No units configured → show None + all master units
                                unitsWithNone = [
                                  {
                                    Unit_Name: "None",
                                    Unit_Shorthand: "",
                                  },
                                  ...(Array.isArray(itemUnits) ? itemUnits : []),
                                ];
                              } else {
                                // Item has its own units
                                unitsWithNone = allUnits;
                              }


                              // const filtered = unitsWithNone.filter((u) => {
                              //   const label =
                              //     `${u.Unit_Name} (${u.Unit_Shorthand})`.toLowerCase();

                              //   return label.includes(unitSearch.toLowerCase());
                              // });


                              //const selectedLabel = allUnits.find(u => u.Unit_Shorthand === field.value);
                              const selectedLabel = unitsWithNone.find(
                                u => u.Unit_Shorthand === field.value
                              );

                              const getUnitLabel = (unit) =>
                                unit?.Unit_Shorthand
                                  ? `${unit.Unit_Name} (${unit.Unit_Shorthand})`
                                  : unit.Unit_Name;
                              const displayLabel = selectedLabel
                                ? getUnitLabel(selectedLabel)
                                : "";
                              const filtered = unitsWithNone.filter((u) => {
                                const label = getUnitLabel(u).toLowerCase();

                                return label.includes(
                                  (rows[i]?.unitSearch || "").toLowerCase()
                                );
                              });
                              return (
                                <div
                                  //  ref={unitRef} 
                                  ref={(el) => (unitRefs.current[i] = el)}
                                  style={{ position: "relative", width: "100%" }}>


                                  <input
                                    readOnly
                                    value={displayLabel}
                                    onClick={() => {
                                      handleRowChange(i, "unitOpen", true);
                                      handleRowChange(i, "itemOpen", false);
                                      handleRowChange(i, "CategoryOpen", false);
                                    }}
                                  />

                                  {rows[i]?.unitOpen && (
                                    <div
                                      style={{
                                        position: "absolute",
                                        top: "100%",
                                        left: 0,
                                        zIndex: 30,
                                        width: "180px",
                                        background: "white",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: 6,
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                        marginTop: 2,
                                        maxHeight: 180,
                                        overflowY: "auto",
                                      }}
                                    >
                                      <input
                                        type="text"
                                        placeholder="Search unit..."
                                        value={rows[i]?.unitSearch || ""}
                                        // value={unitSearch}
                                        onChange={(e) =>
                                          handleRowChange(i, "unitSearch", e.target.value)
                                        }
                                        //onChange={(e) => setUnitSearch(e.target.value)}
                                        style={{
                                          width: "100%",
                                          marginBottom: 0,

                                        }}
                                      />
                                      {!hasPrimary && !hasSecondary && (
                                        <div
                                          onClick={() => {
                                            setActiveUnitRow(i);
                                            setShowAddUnitModal(true);

                                            handleRowChange(i, "unitOpen", false);
                                            handleRowChange(i, "unitSearch", "");
                                          }}
                                          style={{
                                            padding: "8px 10px",
                                            borderBottom: "1px solid #e5e7eb",
                                            cursor: "pointer",
                                            fontSize: 12,
                                            fontWeight: 600,
                                            color: "#4CA1AF",
                                            background: "#f8fafc",
                                          }}
                                        >
                                          + Add Unit
                                        </div>
                                      )}
                                      {filtered.length === 0 ? (
                                        <div
                                          onClick={() => {
                                            field.onChange("");

                                            setValue(
                                              `items.${i}.Item_Unit`,
                                              "",
                                              {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                              }
                                            );

                                            handleRowChange(i, "unitOpen", false);
                                            handleRowChange(i, "unitSearch", "");

                                            //setUnitSearch("");
                                          }}
                                          style={{
                                            padding: "6px 10px",
                                            fontSize: 12,
                                            //color: "#9ca3af",
                                            backgroundColor:
                                              field.value === "" ? "#eaf6f7" : "transparent",
                                            color:
                                              field.value === "" ? "#4CA1AF" : "#374151",
                                            fontWeight:
                                              field.value === "" ? 500 : 400,
                                          }}
                                        >
                                          None
                                        </div>
                                      ) : (
                                        filtered.map((unit) => {
                                          const isSelected =
                                            field.value === unit.Unit_Shorthand;

                                          return (
                                            <div
                                              key={unit.Unit_Shorthand}
                                              // onClick={() => {
                                              //   const newUnit = unit.Unit_Shorthand;

                                              //   const previousUnit = field.value;

                                              //   field.onChange(newUnit);

                                              //   handleRowChange(
                                              //     i,
                                              //     "Item_Unit",
                                              //     newUnit
                                              //   );

                                              //   setValue(
                                              //     `items.${i}.Item_Unit`,
                                              //     newUnit,
                                              //     {
                                              //       shouldValidate: true,
                                              //       shouldDirty: true,
                                              //     }
                                              //   );

                                              //   // close dropdown
                                              //   handleRowChange(i, "unitOpen", false);
                                              //   handleRowChange(i, "unitSearch", "");

                                              //   //setUnitSearch("");


                                              //   const primaryUnit =
                                              //     row?.Primary_Unit;

                                              //   const secondaryUnit =
                                              //     row?.Secondary_Unit;

                                              //   const conversionRate =
                                              //     Number(
                                              //       row?.Conversion_Rate
                                              //     ) || 0;

                                              //   if (
                                              //     previousUnit &&
                                              //     newUnit &&
                                              //     previousUnit !== newUnit &&
                                              //     primaryUnit &&
                                              //     secondaryUnit &&
                                              //     conversionRate > 0
                                              //   ) {
                                              //     const basePrice =
                                              //       Number(baseSalePriceRef.current[i]) || 0;

                                              //     const baseUnit = baseSaleUnitRef.current[i];

                                              //     if (
                                              //       basePrice <= 0 ||
                                              //       !baseUnit
                                              //     )
                                              //       return;

                                              //     let newPrice;

                                              //     if (newUnit === baseUnit) {
                                              //       newPrice = basePrice;
                                              //     } else if (
                                              //       baseUnit === primaryUnit &&
                                              //       newUnit === secondaryUnit
                                              //     ) {
                                              //       newPrice =
                                              //         basePrice /
                                              //         conversionRate;
                                              //     } else if (
                                              //       baseUnit === secondaryUnit &&
                                              //       newUnit === primaryUnit
                                              //     ) {
                                              //       newPrice =
                                              //         basePrice *
                                              //         conversionRate;
                                              //     } else {
                                              //       return;
                                              //     }

                                              //     const roundedPrice =
                                              //       newPrice.toFixed(2);

                                              //     setValue(
                                              //       `items.${i}.Sale_Price`,
                                              //       roundedPrice,
                                              //       {
                                              //         shouldValidate: true,
                                              //         shouldDirty: true,
                                              //       }
                                              //     );


                                              //     const {

                                              //       Amount,
                                              //       Total_Amount,
                                              //       Balance_Due,
                                              //     } = calculateRowAmount(
                                              //       {
                                              //         ...itemsValues[i],
                                              //         Sale_Price:
                                              //           roundedPrice,
                                              //       },
                                              //       i,
                                              //       itemsValues
                                              //     );

                                              //     // setValue(
                                              //     //   `items.${i}.Tax_Amount`,
                                              //     //   Tax_Amount,
                                              //     //   {
                                              //     //     shouldValidate: true,
                                              //     //     shouldDirty: true,
                                              //     //   }
                                              //     // );

                                              //     setValue(
                                              //       `items.${i}.Amount`,
                                              //       Amount,
                                              //       {
                                              //         shouldValidate: true,
                                              //         shouldDirty: true,
                                              //       }
                                              //     );
                                              //     syncTotalsAfterItemChange();
                                              //     // setValue("Total_Amount",Total_Amount,{
                                              //     //     shouldValidate: true,
                                              //     //     shouldDirty: true,
                                              //     //   }
                                              //     // );

                                              //     // setValue("Balance_Due",Balance_Due,{shouldValidate: true,shouldDirty: true,});
                                              //   }
                                              // }}
                                              onClick={() => {
                                                const newUnit = unit.Unit_Shorthand;

                                                // Update selected unit
                                                field.onChange(newUnit);

                                                setValue(`items.${i}.Item_Unit`, newUnit, {
                                                  shouldValidate: true,
                                                  shouldDirty: true,
                                                });

                                                handleRowChange(i, "Item_Unit", newUnit);

                                                // Get category Rate Per Gram from top-level form field
                                                const categoryRatePerGram = getValues("Sale_Per_Unit_Price");

                                                // Calculate item price according to selected unit
                                                const calculatedSalePerUnitPrice = getCategorySalePerUnitPrice(
                                                  categoryRatePerGram,
                                                  newUnit
                                                );

                                                // Update item's Sale_Price
                                                setValue(`items.${i}.Sale_Price`, calculatedSalePerUnitPrice, {
                                                  shouldValidate: true,
                                                  shouldDirty: true,
                                                });

                                                // Update base price references
                                                baseSalePriceRef.current[i] =
                                                  Number(calculatedSalePerUnitPrice) || 0;

                                                baseSaleUnitRef.current[i] = newUnit;

                                                // Close dropdown
                                                handleRowChange(i, "unitOpen", false);
                                                handleRowChange(i, "unitSearch", "");

                                                // Recalculate row amount
                                                const currentItems = getValues("items") || [];

                                                const { Amount } = calculateRowAmount(
                                                  {
                                                    ...currentItems[i],
                                                    Item_Unit: newUnit,
                                                    Sale_Per_Unit_Price: calculatedSalePerUnitPrice,
                                                  },
                                                  i,
                                                  currentItems
                                                );

                                                setValue(`items.${i}.Amount`, Amount, {
                                                  shouldValidate: true,
                                                  shouldDirty: true,
                                                });

                                                syncTotalsAfterItemChange();
                                              }}
                                              style={{
                                                padding: "6px 10px",
                                                fontSize: 12,
                                                cursor: "pointer",
                                                backgroundColor: isSelected
                                                  ? "#eaf6f7"
                                                  : "transparent",
                                                color: isSelected
                                                  ? "#4CA1AF"
                                                  : "#374151",
                                                fontWeight: isSelected
                                                  ? 500
                                                  : 400,
                                              }}
                                            >
                                              {getUnitLabel(unit)}
                                              {/* {unit.Unit_Name} (
                                                                    {unit.Unit_Shorthand}) */}
                                            </div>
                                          );
                                        })
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            }}
                          />

                          {errors?.items?.[i]?.Item_Unit && (
                            <p className="text-red-500 text-xs mt-1">{errors.items[i].Item_Unit.message}</p>
                          )}
                        </td>


                        {/* Price/Unit */}
                        <td style={{ padding: "0px", width: "8%" }}>
                          <div className="d-flex align-items-center">
                            <input
                              type="text"
                              className="form-control"
                              style={{ width: "100%", marginBottom: "0px" }}
                              {...register(`items.${i}.Sale_Price`)}

                              onChange={(e) => {
                                let val = e.target.value.replace(/[^0-9.]/g, "");

                                const parts = val.split(".");
                                if (parts.length > 2) {
                                  val = parts[0] + "." + parts.slice(1).join("");
                                }

                                if (val.includes(".")) {
                                  const [intPart, decPart] = val.split(".");
                                  val = intPart + "." + decPart.slice(0, 2);
                                }

                                e.target.value = val;

                                // Update Sale Price
                                setValue(`items.${i}.Sale_Price`, val, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                baseSalePriceRef.current[i] = Number(val) || 0;
                                baseSaleUnitRef.current[i] = itemsValues[i]?.Item_Unit || "";

                                // =====================================================
                                // CALCULATE DISCOUNT ON SALE PRICE BACKWARDS
                                // =====================================================

                                // if (showMRP && calculateSalePriceFromMRP) {
                                //   const mrp = Number(itemsValues[i]?.MRP) || 0;
                                //   const enteredSalePrice = Number(val) || 0;

                                //   let mrpDiscount = 0;

                                //   if (mrp > 0 && enteredSalePrice <= mrp) {
                                //     mrpDiscount =
                                //       ((mrp - enteredSalePrice) / mrp) * 100;
                                //   }

                                //   const discountDisplay =
                                //     mrpDiscount === 0
                                //       ? ""
                                //       : mrpDiscount.toFixed(3);

                                //   setValue(
                                //     `items.${i}.Discount_On_MRP_For_Sale_Percentage`,
                                //     discountDisplay,
                                //     {
                                //       shouldValidate: true,
                                //       shouldDirty: true,
                                //     }
                                //   );
                                // }

                                // Sale discount is always Percentage


                                // =====================================================
                                // RECALCULATE ROW AMOUNT
                                // =====================================================

                                // const { Tax_Amount, Amount } = calculateRowAmount(
                                //   {
                                //     ...itemsValues[i],
                                //     Sale_Price: val,

                                //   },
                                //   i,
                                //   itemsValues
                                // );
                                const { Amount } = calculateRowAmount(
                                  {
                                    ...itemsValues[i],
                                    Sale_Price: val,

                                  },
                                  i,
                                  itemsValues
                                );

                                //setValue(`items.${i}.Tax_Amount`, Tax_Amount);
                                setValue(`items.${i}.Amount`, Amount);

                                syncTotalsAfterItemChange();
                              }}
                              // onChange={(e) => {
                              //   let val = e.target.value.replace(/[^0-9.]/g, "");
                              //   const parts = val.split(".");
                              //   if (parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");
                              //   if (val.includes(".")) {
                              //     const [intPart, decPart] = val.split(".");
                              //     val = intPart + "." + decPart.slice(0, 2);
                              //   }

                              //   e.target.value = val;

                              //   // 🟩 Update RHF internal state FOR VALIDATION
                              //   setValue(`items.${i}.Sale_Price`, val, { shouldValidate: true, shouldDirty: true });
                              //   baseSalePriceRef.current[i] = Number(val) || 0;
                              //   baseSaleUnitRef.current[i] = itemsValues[i]?.Item_Unit || "";
                              //   const { Tax_Amount, Amount, Total_Amount, Balance_Due } = calculateRowAmount(
                              //     { ...itemsValues[i], Sale_Price: val },
                              //     i,
                              //     itemsValues
                              //   );

                              //   setValue(`items.${i}.Tax_Amount`, Tax_Amount);
                              //   setValue(`items.${i}.Amount`, Amount);
                              //   syncTotalsAfterItemChange();
                              //   // setValue("Total_Amount", Total_Amount);
                              //   // setValue("Balance_Due", Balance_Due);
                              // }}


                              placeholder="Price"
                            />

                          </div>
                          {errors?.items?.[i]?.Sale_Price && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.items[i].Sale_Price.message}
                            </p>
                          )}
                        </td>

                        {/* Discount */}
                        {/* <td style={{ padding: "0px", width: "14%" }}>
                          <div className="d-flex align-items-center">
                            <input
                              type="text"
                              className="form-control"
                              style={{ width: "50%", marginBottom: "0px" }}
                              {...register(`items.${i}.Discount_On_Sale_Price`)}

                              onInput={(e) => {
                                let val = e.target.value;

                                // allow digits + 1 dot
                                val = val.replace(/[^0-9.]/g, "");

                                const parts = val.split(".");
                                if (parts.length > 2) {
                                  val = parts[0] + "." + parts.slice(1).join("");
                                }

                                if (val.includes(".")) {
                                  const [int, dec] = val.split(".");
                                  val = int + "." + dec;
                                }

                                e.target.value = val;

                                const { Tax_Amount, Amount, Total_Amount, Balance_Due } = calculateRowAmount(
                                  { ...itemsValues[i], Discount_On_Sale_Price: val },
                                  i,
                                  itemsValues
                                );

                                setValue(`items.${i}.Tax_Amount`, Tax_Amount);
                                setValue(`items.${i}.Amount`, Amount);
                                syncTotalsAfterItemChange();
                                // setValue("Total_Amount", Total_Amount);
                                // setValue("Balance_Due", Balance_Due);
                              }}

                              placeholder="Discount"
                            />
                            <Controller
                              control={control}
                              name={`items.${i}.Discount_Type_On_Sale_Price`}
                              render={({ field }) => (
                                <select
                                  {...field}
                                  className="form-select ms-2"
                                  style={{ width: "50%", fontSize: "12px" }}
                                  onChange={(e) => {
                                    field.onChange(e); // ✅ let RHF handle its state


                                    const { Tax_Amount, Amount, Total_Amount, Balance_Due } = calculateRowAmount(
                                      { ...itemsValues[i], Discount_Type_On_Sale_Price: e.target.value },
                                      i,
                                      itemsValues
                                    );

                                    setValue(`items.${i}.Tax_Amount`, Tax_Amount, { shouldValidate: true, shouldDirty: true });
                                    setValue(`items.${i}.Amount`, Amount, { shouldValidate: true, shouldDirty: true });
                                    syncTotalsAfterItemChange();
                                    // setValue("Total_Amount", Total_Amount, { shouldValidate: true, shouldDirty: true });
                                    // setValue("Balance_Due", Balance_Due, { shouldValidate: true, shouldDirty: true });
                                  }}
                                >
                                  <option value="Percentage">%</option>
                                  <option value="Amount">Amount</option>
                                </select>
                              )}
                            />
                          </div>
                        </td> */}


                        {/* <td style={{ padding: "0px", width: "12%" }}>
                        <Controller

                          control={control}
                          name={`items.${i}.Tax_Type`}
                          render={({ field }) => (
                            <select
                              {...field}
                              className="form-select"
                              // style={{
                              //   width: "100%", fontSize: "12px", marginBottom: "0px",
                              //   pointerEvents: "none", // ✅ visually disabled
                              //   cursor: "not-allowed",
                              //   backgroundColor: "#f3f4f6", // light gray
                              // }}
                              onChange={(e) => {
                                field.onChange(e); // ✅ update RHF value

                                // const { Tax_Amount, Amount,Total_Amount } = calculateRowAmount({
                                //   ...itemsValues[i],
                                //   Tax_Type: e.target.value,
                                // });
                                const { Tax_Amount, Amount, Total_Amount, Balance_Due } = calculateRowAmount(
                                  { ...itemsValues[i], Tax_Type: e.target.value },
                                  i,
                                  itemsValues
                                );

                                setValue(`items.${i}.Tax_Amount`, Tax_Amount, { shouldValidate: true, shouldDirty: true });
                                setValue(`items.${i}.Amount`, Amount, { shouldValidate: true, shouldDirty: true });
                                syncTotalsAfterItemChange();
                                // setValue("Total_Amount", Total_Amount, { shouldValidate: true, shouldDirty: true });
                                // setValue("Balance_Due", Balance_Due, { shouldValidate: true, shouldDirty: true });
                              }}
                            >
                              <option value="None">None</option>
                              <option value="GST0">GST @0%</option>
                              <option value="IGST0">IGST @0%</option>
                              <option value="GST0.25">GST @0.25%</option>
                              <option value="IGST0.25">IGST @0.25%</option>
                              <option value="GST3">GST @3%</option>
                              <option value="IGST3">IGST @3%</option>
                              <option value="GST5">GST @5%</option>
                              <option value="IGST5">IGST @5%</option>
                              <option value="GST12">GST @12%</option>
                              <option value="IGST12">IGST @12%</option>
                              <option value="GST18">GST @18%</option>
                              <option value="IGST18">IGST @18%</option>
                              <option value="GST28">GST @28%</option>
                              <option value="IGST28">IGST @28%</option>
                              <option value="GST40">GST @40%</option>
                              <option value="IGST40">IGST @40%</option>
                            </select>
                          )}
                        />
                      </td> */}
                        {/* Tax Amount Entry*/}
                        {/* <td style={{ padding: "0px", width: showFreeQuantity ? "8%" : "10%" }}>
                          <Controller
                            control={control}
                            name={`items.${i}.Tax_Type`}
                            render={({ field }) => (
                              <select
                                {...field}
                                className="form-select"
                                style={{
                                  fontSize: showFreeQuantity ? "10px" : "12px",
                                  padding: "2px 4px",
                                }}
                                onChange={(e) => {
                                  field.onChange(e);

                                  const {
                                    Tax_Amount,
                                    Amount

                                  } = calculateRowAmount(
                                    {
                                      ...itemsValues[i],
                                      Tax_Type: e.target.value,
                                    },
                                    i,
                                    itemsValues
                                  );

                                  setValue(
                                    `items.${i}.Tax_Amount`,
                                    Tax_Amount,
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  setValue(
                                    `items.${i}.Amount`,
                                    Amount,
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  syncTotalsAfterItemChange();
                                }}
                              >
                            

                                <option value="None">
                                  None
                                </option>

                               

                                {enableGST && (
                                  <>
                                    <option value="GST0">GST @0%</option>
                                    <option value="IGST0">IGST @0%</option>
                                    <option value="GST0.25">GST @0.25%</option>
                                    <option value="IGST0.25">IGST @0.25%</option>
                                    <option value="GST3">GST @3%</option>
                                    <option value="IGST3">IGST @3%</option>
                                    <option value="GST5">GST @5%</option>
                                    <option value="IGST5">IGST @5%</option>
                                    <option value="GST12">GST @12%</option>
                                    <option value="IGST12">IGST @12%</option>
                                    <option value="GST18">GST @18%</option>
                                    <option value="IGST18">IGST @18%</option>
                                    <option value="GST28">GST @28%</option>
                                    <option value="IGST28">IGST @28%</option>
                                    <option value="GST40">GST @40%</option>
                                    <option value="IGST40">IGST @40%</option>
                                  </>
                                )}
                              </select>
                            )}
                          />
                        </td> */}
                        {/* Tax Amount */}
                        {/* <td style={{ width: "8%" }}>
                          <input
                            type="text"
                            className="form-control"
                            style={{ backgroundColor: "transparent" }}
                            {...register(`items.${i}.Tax_Amount`)}
                            readOnly
                          />
                        </td> */}

                        {/* Amount */}
                        <td style={{ width: "8%" }}>
                          <input
                            type="text"
                            className="form-control"
                            style={{ backgroundColor: "transparent" }}
                            {...register(`items.${i}.Amount`)}
                            readOnly
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={1}></td>
                      <td>Total</td>
                      {enableHSNCode && <td></td>}
                      <td></td>
                      {/* {showMRP && <td></td>}

                      
                      {showMRP && calculateSalePriceFromMRP && <td></td> */}

                      <td className="text-right">
                        {totals.totalQty.toFixed(2)}
                      </td>
                      {/* {showFreeQuantity && (<td className="text-right">
                        {totals.freeQuantity}
                      </td>)} */}

                      <td></td>
                      <td></td>

                      {/* <td className="text-right">
                        ₹{totals.totalDiscount.toFixed(2)}
                      </td> 

                       <td></td>

                      <td className="text-right">
                        ₹{totals.totalTax.toFixed(2)}
                      </td> */}

                      <td className="text-right">
                        ₹{totals.totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>


                </table>
                <div className="flex sm:w-1/4 p-2">
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="w-full sm:w-auto whitespace-nowrap text-white font-bold py-2 px-4 rounded"
                    style={{ backgroundColor: "#4CA1AF" }}
                  >
                    + Add Row
                  </button>
                </div>
                {/* <div className="grid grid-cols-1 sm:grid-cols-2 px-2 gap-4 w-full sale-wrapper"> */}
                <div className="grid grid-cols-1 sm:grid-cols-1  px-2 gap-4 w-full sale-wrapper">






                  {/* <div style={{ width: "100%" }}
                    className="grid grid-rows-2 gap-2 w-full sm:w-1/2 lg:w-1/3 ml-auto mr-2 "
                  > */}
                  <div style={{ width: "100%" }}
                    className=" grid grid-rows-2 gap-2 w-full sm:w-1/2 lg:w-1/3 ml-auto mr-2"
                  >

                    <div style={{ width: "100%" }}
                      className="flex justify-between items-start gap-6 w-full mr-4">
                      <div
                        style={{ width: "100%" }}
                        className="flex flex-col gap-4 mt-3 w-full min-w-0"
                      >





                        {/* =========================================
                            HUID CHARGES + HUID TAX TYPE
                         ========================================= */}

                        <div className="w-full  rounded p-3 mb-3">

                          <div className="flex items-end justify-end gap-4">

                            {/* LEFT SIDE - HUID TOTAL AMOUNT */}

                            <div className="flex items-center gap-3 ">
                              <span className="font-medium whitespace-nowrap">HUID Charges</span>
                              <input
                                type="text"
                                className="form-control text-end"
                                readOnly
                                style={{
                                  marginBottom: 0,
                                  backgroundColor: "#f3f4f6",
                                }}
                                {...register("Huid_Charges_Amount")}
                                // onChange={(e) => {
                                //   let val = e.target.value.replace(/[^0-9.]/g, "");

                                //   const parts = val.split(".");
                                //   if (parts.length > 2) {
                                //     val = parts[0] + "." + parts.slice(1).join("");
                                //   }

                                //   if (val.includes(".")) {
                                //     const [int, dec] = val.split(".");
                                //     val = int + "." + dec.slice(0, 2);
                                //   }

                                //   e.target.value = val;

                                //   setValue("Huid_Charges_Amount", val, {
                                //     shouldValidate: true,
                                //     shouldDirty: true,
                                //   });

                                //   // Immediately update Total_Amount and Balance_Due
                                //   syncTotalsAfterItemChange();
                                // }}
                              />
                            </div>

                            {/* RIGHT SIDE - HUID TAX TYPE */}

                            <div className="flex items-center gap-3  justify-end">
                              <span className="font-medium whitespace-nowrap">HUID Tax Type</span>

                              <Controller
                                control={control}
                                name="Huid_Tax_Type"
                                render={({ field }) => (
                                  <select
                                    {...field}
                                    className="form-select"
                                    style={{
                                      maxWidth: "200px",
                                      marginBottom: 0,
                                    }}
                                  >
                                    <option value="None">None</option>
                                    <option value="GST0">GST @0%</option>
                                    <option value="GST0.25">GST @0.25%</option>
                                    <option value="GST3">GST @3%</option>
                                    <option value="GST5">GST @5%</option>
                                    <option value="GST12">GST @12%</option>
                                    <option value="GST18">GST @18%</option>
                                    <option value="GST28">GST @28%</option>
                                    <option value="GST40">GST @40%</option>

                                    <option value="IGST0">IGST @0%</option>
                                    <option value="IGST0.25">IGST @0.25%</option>
                                    <option value="IGST3">IGST @3%</option>
                                    <option value="IGST5">IGST @5%</option>
                                    <option value="IGST12">IGST @12%</option>
                                    <option value="IGST18">IGST @18%</option>
                                    <option value="IGST28">IGST @28%</option>
                                    <option value="IGST40">IGST @40%</option>
                                  </select>
                                )}
                              />
                            </div>

                          </div>

                        </div>


                        {/* =========================================
                                 OVERALL SALE TAX TYPE
                       ========================================= */}


                        <div
                          style={{ width: "50%" }}
                          className="flex items-center gap-2 justify-end ml-auto"
                        >

                          <span className="font-medium whitespace-nowrap">Tax Type</span>

                          <Controller
                            control={control}
                            name="Tax_Type"
                            render={({ field }) => (
                              <select
                                {...field}
                                className="form-select"
                                style={{
                                  //maxWidth: "200px",
                                  marginBottom: 0,
                                }}
                                onChange={(e) => {
                                  field.onChange(e.target.value);
                                  syncTotalsAfterItemChange();
                                }}
                              >
                                <option value="None">None</option>
                                <option value="GST0">GST @0%</option>
                                <option value="GST0.25">GST @0.25%</option>
                                <option value="GST3">GST @3%</option>
                                <option value="GST5">GST @5%</option>
                                <option value="GST12">GST @12%</option>
                                <option value="GST18">GST @18%</option>
                                <option value="GST28">GST @28%</option>
                                <option value="GST40">GST @40%</option>

                                <option value="IGST0">IGST @0%</option>
                                <option value="IGST0.25">IGST @0.25%</option>
                                <option value="IGST3">IGST @3%</option>
                                <option value="IGST5">IGST @5%</option>
                                <option value="IGST12">IGST @12%</option>
                                <option value="IGST18">IGST @18%</option>
                                <option value="IGST28">IGST @28%</option>
                                <option value="IGST40">IGST @40%</option>
                              </select>
                            )}
                          />

                        </div>





                        {/* Tax breakup values */}

                        {(() => {
                          // ==========================================
                          // 1. JEWELLERY GST
                          // ==========================================
                          const taxType = watch("Tax_Type") || "None";

                          // getRawTotal() is now GST-exclusive
                          const jewelleryAmount = Number(getRawTotal()) || 0;

                          const jewelleryMatch = taxType.match(/(\d+(?:\.\d+)?)$/);
                          const jewelleryRate = jewelleryMatch
                            ? Number(jewelleryMatch[1])
                            : 0;

                          const jewelleryIsIGST = taxType.startsWith("IGST");

                          const jewelleryCGSTRate = jewelleryIsIGST
                            ? 0
                            : jewelleryRate / 2;

                          const jewellerySGSTRate = jewelleryIsIGST
                            ? 0
                            : jewelleryRate / 2;

                          const jewelleryCGSTAmount =
                            (jewelleryAmount * jewelleryCGSTRate) / 100;

                          const jewellerySGSTAmount =
                            (jewelleryAmount * jewellerySGSTRate) / 100;

                          const jewelleryTotalTax =
                            (jewelleryAmount * jewelleryRate) / 100;


                          // ==========================================
                          // 2. HUID GST
                          // ==========================================
                          const huidTaxType = watch("Huid_Tax_Type") || "None";

                          const huidAmount =
                            Number(watch("Huid_Charges_Amount")) || 0;

                          const huidMatch = huidTaxType.match(/(\d+(?:\.\d+)?)$/);

                          const huidRate = huidMatch
                            ? Number(huidMatch[1])
                            : 0;

                          const huidIsIGST = huidTaxType.startsWith("IGST");

                          const huidCGSTRate = huidIsIGST ? 0 : huidRate / 2;
                          const huidSGSTRate = huidIsIGST ? 0 : huidRate / 2;

                          const huidCGSTAmount =
                            (huidAmount * huidCGSTRate) / 100;

                          const huidSGSTAmount =
                            (huidAmount * huidSGSTRate) / 100;

                          const huidTotalTax =
                            (huidAmount * huidRate) / 100;


                          // ==========================================
                          // 3. OVERALL GST TOTALS
                          // ==========================================
                          const totalTaxableValue = jewelleryAmount + huidAmount;

                          const totalCGST = jewelleryCGSTAmount + huidCGSTAmount;
                          const totalSGST = jewellerySGSTAmount + huidSGSTAmount;

                          const totalTax = jewelleryTotalTax + huidTotalTax;


                          // ==========================================
                          // 4. MAKING CHARGES (NO GST)
                          // ==========================================
                          // const makingChargesAmount =
                          //   Number(watch("Making_Charges_Amount")) || 0;


                          // ==========================================
                          // 5. TRANSACTION-WISE DISCOUNT
                          // ==========================================
                          // const transactionDiscount =
                          //   Number(watch("Transaction_Discount_Amount")) || 0;





                          // ==========================================
                          // 7. COMPACT TABLE STYLING
                          // ==========================================
                          const cellStyle = {
                            padding: "3px 2px",
                            fontSize: "11px",
                            whiteSpace: "normal",
                            overflowWrap: "anywhere",
                            verticalAlign: "middle",
                          };

                          return (
                            <div
                              className="table-responsive table-desi mt-4 mb-3"
                            // className="w-full min-w-0 max-w-full mb-3"
                            // style={{
                            //   width: "100%",
                            //   maxWidth: "100%",
                            //   minWidth: 0,
                            //   boxSizing: "border-box",
                            //   overflow: "hidden",
                            // }}
                            >
                              <table
                                //className="table table-bordered table-sm text-center align-middle mb-0 w-full"
                                className="table table-bordered table-hover"
                              // style={{
                              //   width: "100%",
                              //   maxWidth: "100%",
                              //   minWidth: 0,
                              //   tableLayout: "fixed",
                              //   fontSize: "9px",
                              //   marginBottom: 0,
                              //   borderCollapse: "collapse",
                              // }}
                              >
                                <colgroup>
                                  <col style={{ width: "16%" }} />
                                  <col style={{ width: "15%" }} />
                                  <col style={{ width: "10%" }} />
                                  <col style={{ width: "14%" }} />
                                  <col style={{ width: "10%" }} />
                                  <col style={{ width: "14%" }} />
                                  <col style={{ width: "21%" }} />
                                </colgroup>

                                <thead className="table-light">
                                  <tr>
                                    <th
                                      rowSpan={2}
                                      style={{
                                        ...cellStyle,
                                        whiteSpace: "nowrap",
                                        fontSize: "10px",
                                      }}
                                    >
                                      Description
                                    </th>

                                    <th rowSpan={2} style={cellStyle}>
                                      Taxable Value
                                    </th>

                                    <th colSpan={2} style={cellStyle}>
                                      CGST
                                    </th>

                                    <th colSpan={2} style={cellStyle}>
                                      SGST/UTGST
                                    </th>

                                    <th rowSpan={2} style={cellStyle}>
                                      Total Tax Amount
                                    </th>
                                  </tr>

                                  <tr>
                                    <th style={cellStyle}>Rate</th>
                                    <th style={cellStyle}>Amount</th>
                                    <th style={cellStyle}>Rate</th>
                                    <th style={cellStyle}>Amount</th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {/* JEWELLERY */}
                                  <tr>
                                    <td className="fw-semibold text-start" style={cellStyle}>
                                      Item
                                    </td>

                                    <td style={cellStyle}>
                                      {jewelleryAmount.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}>
                                      {jewelleryCGSTRate.toFixed(3)}%
                                    </td>

                                    <td style={cellStyle}>
                                      {jewelleryCGSTAmount.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}>
                                      {jewellerySGSTRate.toFixed(3)}%
                                    </td>

                                    <td style={cellStyle}>
                                      {jewellerySGSTAmount.toFixed(2)}
                                    </td>

                                    <td className=" fw-semibold" style={cellStyle}>
                                      {jewelleryTotalTax.toFixed(2)}

                                      {jewelleryIsIGST && (
                                        <div className="text-muted" style={{ fontSize: "8px" }}>
                                          IGST
                                        </div>
                                      )}
                                    </td>
                                  </tr>

                                  {/* HUID CHARGES */}
                                  <tr>
                                    <td className="fw-semibold text-start" style={cellStyle}>
                                      HUID Charges
                                    </td>

                                    <td style={cellStyle}>
                                      {huidAmount.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}>
                                      {huidCGSTRate.toFixed(3)}%
                                    </td>

                                    <td style={cellStyle}>
                                      {huidCGSTAmount.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}>
                                      {huidSGSTRate.toFixed(3)}%
                                    </td>

                                    <td style={cellStyle}>
                                      {huidSGSTAmount.toFixed(2)}
                                    </td>

                                    <td className=" fw-semibold" style={cellStyle}>
                                      {huidTotalTax.toFixed(2)}

                                      {huidIsIGST && (
                                        <div className="text-muted" style={{ fontSize: "8px" }}>
                                          IGST
                                        </div>
                                      )}
                                    </td>
                                  </tr>

                                  {/* GST TOTAL */}
                                  <tr className="fw-bold table-light">
                                    <td className="text-start" style={cellStyle}>
                                      Total
                                    </td>

                                    <td style={cellStyle}>
                                      {totalTaxableValue.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}></td>

                                    <td style={cellStyle}>
                                      {totalCGST.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}></td>

                                    <td style={cellStyle}>
                                      {totalSGST.toFixed(2)}
                                    </td>

                                    <td style={cellStyle}>
                                      {totalTax.toFixed(2)}
                                    </td>
                                  </tr>


                                  {/* <tr>
                                    <td colSpan={6} className="text-start fw-semibold" style={cellStyle}>
                                      Making Charges
                                    </td>

                                    <td className="text-end" style={cellStyle}>
                                      {makingChargesAmount.toFixed(2)}
                                    </td>
                                  </tr>

                                  
                                  <tr>
                                    <td colSpan={6} className="text-start fw-semibold" style={cellStyle}>
                                      Discount
                                    </td>

                                    <td className="text-end" style={cellStyle}>
                                      - {transactionDiscount.toFixed(2)}
                                    </td>
                                  </tr> */}

                                  {/* FINAL TOTAL AMOUNT */}
                                  {/* <tr className="fw-bold table-light">
                                    <td colSpan={6} className="text-start" style={cellStyle}>
                                      Final Total Amount
                                    </td>

                                    <td className="text-end" style={cellStyle}>
                                      {finalTotalAmount.toFixed(2)}
                                    </td>
                                  </tr> */}
                                </tbody>
                              </table>
                            </div>
                          );
                        })()}

                        <div
                          style={{ width: "50%" }}
                          className="flex items-center gap-2 justify-end ml-auto"
                        >
                          <span className="font-medium whitespace-nowrap">
                            Making Charges
                          </span>

                          {/* Discount Percentage */}
                          <input
                            type="text"
                            placeholder="%"
                            className="form-control"
                            style={{
                              marginBottom: "0px",
                              height: "1.5rem",
                              textAlign: "right",
                            }}
                            {...register("Making_Charges_Percentage")}
                            onChange={(e) => {
                              let val = e.target.value.replace(/[^0-9.]/g, "");

                              const parts = val.split(".");

                              // Only one decimal point
                              if (parts.length > 2) {
                                val =
                                  parts[0] +
                                  "." +
                                  parts.slice(1).join("");
                              }

                              // Maximum 3 decimal places
                              if (val.includes(".")) {
                                const [int, dec] = val.split(".");
                                val = int + "." + dec.slice(0, 3);
                              }

                              const numericValue = Number(val);

                              //  Prevent ANY value greater than 100
                              if (val !== "" && numericValue > 100) {
                                toast.error("Making charge percentage cannot be greater than 100%");

                                // Restore previous valid value
                                const previousValue =
                                  watch("Making_Charges_Percentage") || "";

                                e.target.value = previousValue;

                                return;
                              }

                              e.target.value = val;

                              const percentage = Number(val) || 0;
                              const subtotal = getRawTotal();

                              const makingChargesAmount =
                                (subtotal * percentage) / 100;

                              setValue(
                                "Making_Charges_Percentage",
                                val,
                                {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                }
                              );

                              setValue(
                                "Making_Charges_Amount",
                                makingChargesAmount > 0
                                  ? makingChargesAmount.toFixed(2)
                                  : "",
                                {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                }
                              );

                              syncTotalsAfterItemChange();
                            }}
                          />

                          {/* Discount Amount */}
                          <input
                            type="text"
                            placeholder="Amount"
                            className="form-control"
                            style={{
                              marginBottom: "0px",
                              height: "1.5rem",
                              textAlign: "right",
                            }}
                            {...register("Making_Charges_Amount")}
                            onChange={(e) => {
                              let val = e.target.value.replace(/[^0-9.]/g, "");

                              const parts = val.split(".");
                              if (parts.length > 2) {
                                val =
                                  parts[0] +
                                  "." +
                                  parts.slice(1).join("");
                              }

                              if (val.includes(".")) {
                                const [int, dec] = val.split(".");
                                val = int + "." + dec.slice(0, 3);
                              }

                              e.target.value = val;

                              const amount = Number(val) || 0;
                              const subtotal = getRawTotal();

                              const percentage =
                                subtotal > 0
                                  ? (amount / subtotal) * 100
                                  : 0;

                              setValue(
                                "Making_Charges_Amount",
                                val,
                                {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                }
                              );

                              setValue(
                                "Making_Charges_Percentage",
                                amount > 0
                                  ? percentage.toFixed(3)
                                  : "",
                                {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                }
                              );

                              //syncTotalsAfterItemChange(amount);
                              syncTotalsAfterItemChange();
                            }}
                          />
                        </div>



                        {enableTransactionWiseDiscount && (
                          <div
                            style={{ width: "50%" }}
                            //className="flex items-center gap-2 justify-end ml-auto"
                            className="flex items-center gap-2 justify-end ml-auto"
                          >
                            <span className="font-medium whitespace-nowrap">
                              Discount
                            </span>

                            {/* Discount Percentage */}
                            <input
                              type="text"
                              placeholder="%"
                              className="form-control"
                              style={{
                                marginBottom: "0px",
                                height: "1.5rem",
                                textAlign: "right",
                              }}
                              {...register("Transaction_Discount_Percentage")}
                              onChange={(e) => {
                                let val = e.target.value.replace(/[^0-9.]/g, "");

                                const parts = val.split(".");

                                // Allow only one decimal point
                                if (parts.length > 2) {
                                  val = parts[0] + "." + parts.slice(1).join("");
                                }

                                // Maximum 3 decimal places
                                if (val.includes(".")) {
                                  const [int, dec] = val.split(".");
                                  val = int + "." + dec.slice(0, 3);
                                }

                                const numericValue = Number(val);

                                // Prevent percentage greater than 100
                                if (val !== "" && numericValue > 100) {
                                  toast.error("Discount percentage cannot be greater than 100%");

                                  e.target.value =
                                    watch("Transaction_Discount_Percentage") || "";

                                  return;
                                }

                                e.target.value = val;

                                const percentage = Number(val) || 0;
                                const subtotal = Number(getRawTotal()) || 0;

                                const discountAmount = (subtotal * percentage) / 100;

                                setValue("Transaction_Discount_Percentage", val, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                setValue(
                                  "Transaction_Discount_Amount",
                                  discountAmount > 0 ? discountAmount.toFixed(2) : "",
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );

                                syncTotalsAfterItemChange();
                              }}
                            />

                            {/* Discount Amount */}
                            <input
                              type="text"
                              placeholder="Amount"
                              className="form-control"
                              style={{
                                marginBottom: "0px",
                                height: "1.5rem",
                                textAlign: "right",
                              }}
                              {...register("Transaction_Discount_Amount")}
                              onChange={(e) => {
                                let val = e.target.value.replace(/[^0-9.]/g, "");

                                // Allow only one decimal point
                                const parts = val.split(".");

                                if (parts.length > 2) {
                                  val = parts[0] + "." + parts.slice(1).join("");
                                }

                                // Allow maximum 3 decimal places, without adding decimals
                                if (val.includes(".")) {
                                  const [int, dec] = val.split(".");
                                  val = int + "." + dec.slice(0, 3);
                                }

                                e.target.value = val;

                                const amount = Number(val) || 0;
                                const subtotal = Number(getRawTotal()) || 0;

                                const percentage =
                                  subtotal > 0 ? (amount / subtotal) * 100 : 0;

                                setValue("Transaction_Discount_Amount", val, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                setValue(
                                  "Transaction_Discount_Percentage",
                                  amount > 0 ? percentage.toFixed(3) : "",
                                  {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  }
                                );

                                syncTotalsAfterItemChange(null, amount);
                              }}
                            />
                          </div>
                        )}
                        <div
                          //style={{ width: "100%" }}
                          style={{ width: "50%" }}
                          className="flex items-center gap-2 justify-end ml-auto"
                        //className="flex justify-between items-center gap-6 w-full mr-4"
                        >
                          {/* Round Off */}

                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="roundOffCheck"
                              className="w-4 h-4 cursor-pointer"
                              checked={isRoundOff}


                              onChange={(e) => {
                                const isChecked = e.target.checked;
                                setIsRoundOff(isChecked);

                                if (isChecked) {
                                  const totalBeforeRoundOff = getTotalBeforeRoundOff();

                                  const rounded = Math.round(totalBeforeRoundOff);

                                  const diff = Number(
                                    (rounded - totalBeforeRoundOff).toFixed(2)
                                  );

                                  setValue(
                                    "Round_Off",
                                    diff !== 0 ? diff.toFixed(2) : "",
                                    {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    }
                                  );

                                  applyRoundOff(diff);
                                } else {
                                  setValue("Round_Off", "", {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  });

                                  applyRoundOff(0);
                                }
                              }}

                            />

                            <span className="font-medium whitespace-nowrap">
                              Round Off
                            </span>

                            <input
                              type="text"
                              style={{
                                marginTop: "10px",
                                height: "1.5rem",
                              }}
                              className="border border-gray-300 text-right text-sm"
                              {...register("Round_Off")}
                              disabled={!isRoundOff}
                              onChange={(e) => {
                                const val = e.target.value;

                                setValue("Round_Off", val, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });

                                const numVal = parseFloat(val) || 0;

                                applyRoundOff(numVal);
                              }}
                            />
                          </div>
                          {/* Total Amount */}


                          <div
                            //style={{ width: "100%" }} 
                            style={{ width: "100%" }}
                            className="flex items-center gap-2">
                            <span className="font-medium whitespace-nowrap">Total Amount</span>

                            <input
                              style={{ marginBottom: "0px", backgroundColor: "transparent", height: "1rem", width: "100%" }}
                              type="text"
                              className="form-control"
                              {...register("Total_Amount")}
                              readOnly
                            />
                          </div>
                          {/* </div> */}


                        </div>
                        {/* {saleMode === "Credit" && (
                          <>
                            {/* <div style={{ width: "100%" }} className="flex items-center  gap-3 relative ">

                              <div className="flex items-center gap-2 relative">

                                <input
                                  type="checkbox"


                                  id="totalReceivedCheck"
                                  className="w-4 h-4 cursor-pointer"
                                  //disabled={splitsWatch.length > 1}   // 🔹 add this

                                  onChange={(e) => {

                                    const isChecked = e.target.checked;
                                    const totalAmount = parseFloat(watch("Total_Amount"));

                                    // 🧠 If no total amount entered, do nothing
                                    if (!totalAmount || isNaN(totalAmount)) {
                                      // Optional: visually reset the checkbox


                                      // Clear both fields to stay consistent
                                      setValue("Total_Received", "");
                                      setValue("Balance_Due", "");
                                      // if (splitsWatch.length === 1) {
                                      //   setValue("splits.0.Amount", "", { shouldValidate: true, shouldDirty: true });
                                      // }
                                      return;
                                    }

                                    if (isChecked) {
                                      // ✅ Set Total_Received = Total_Amount, Balance_Due = 0
                                      setValue("Total_Received", totalAmount.toFixed(2));
                                      setValue("Balance_Due", 0);
                                    } else {
                                      // ✅ When unchecked, restore Balance_Due = Total_Amount
                                      setValue("Total_Received", "");
                                      setValue("Balance_Due", totalAmount.toFixed(2));
                                    }
                                    // if (splitsWatch.length === 1) {
                                    //   setValue(
                                    //     "splits.0.Amount",
                                    //     isChecked ? totalAmount.toFixed(2) : "",
                                    //     { shouldValidate: true, shouldDirty: true }
                                    //   );
                                    // }
                                  }}
                                />
                                <span
                                  htmlFor="totalReceivedCheck"
                                  className="font-medium whitespace-nowrap"
                                >
                                  Total Received
                                </span>

                              </div>


                              <input
                                type="text"
                                {...register("Total_Received")}
                                style={{ marginBottom: "0px", height: "1rem", width: "100%" }}
                                //readOnly={splitsWatch.length > 1}
                                onChange={(e) => {
                                  //if (splitsWatch.length > 1) return;
                                  let val = e.target.value.replace(/[^0-9.]/g, "");

                                  // Allow only one dot
                                  const parts = val.split(".");
                                  if (parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");

                                  // Limit to 2 decimals
                                  if (val.includes(".")) {
                                    const [int, dec] = val.split(".");
                                    val = int + "." + dec.slice(0, 2);
                                  }

                                  e.target.value = val;
                                  setValue("Total_Received", val);

                                  const totalReceived = parseFloat(val || 0);
                                  const totalAmount = parseFloat(watch("Total_Amount") || 0);
                                  setValue("Balance_Due", (totalAmount - totalReceived).toFixed(2));
                                  // if (splitsWatch.length === 1) {
                                  //   const val = e.target.value;
                                  //   setValue("splits.0.Amount", val, { shouldValidate: true, shouldDirty: true });
                                  // }
                                  //clearErrors("splits.0.Amount"); // already there ✅
                                }}
                                className="form-control"
                              />
                            </div> 




                            <div style={{ width: "100%" }}
                              className="flex  gap-2 items-center ">

                              <span className="font-medium whitespace-nowrap">Balance Due</span>
                              <input
                                style={{
                                  backgroundColor: "transparent", marginBottom: "0px",
                                  height: "1rem", width: "100%"
                                }}
                                type="text"
                                className="form-control  "
                                {...register("Balance_Due")}

                                readOnly
                              />
                            </div>
                          </>
                        )} */}
                        {/* </div> */}

                      </div>
                    </div>

                    <div className="flex flex-col px-2 gap-4">



                      <div className="flex flex-col mt-3 gap-4 w-full border border-gray-300 p-3">

                        {/* ===================================== */}
                        {/* OLD JEWELLERY EXCHANGE - FIRST */}
                        {/* ===================================== */}


                        <div className="border border-gray-300 rounded-md p-3 w-full">
                          <h5 className="font-semibold text-sm mb-3">
                            Old Item Exchange
                          </h5>

                          {exchangeFields.length > 0 && (
                            <div
                              //className="overflow-x-auto"
                              className="table-responsive table-desi"
                            >
                              <table className="table table-bordered table-hover w-full table-fixed">
                                <colgroup>
                                  <col style={{ width: "38%" }} />
                                  <col style={{ width: "13%" }} />
                                  <col style={{ width: "17%" }} />
                                  <col style={{ width: "22%" }} />
                                  <col style={{ width: "10%" }} />
                                </colgroup>

                                <thead>
                                  <tr>
                                    <th>Item Name</th>
                                    <th>Qty</th>
                                    <th>Rate</th>
                                    <th>Amount</th>
                                    <th></th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {exchangeFields.map((field, index) => {
                                    const quantityField = register(
                                      `exchanges.${index}.Quantity`
                                    );

                                    const rateField = register(
                                      `exchanges.${index}.Rate`
                                    );

                                    const quantity = watch(`exchanges.${index}.Quantity`);
                                    const rate = watch(`exchanges.${index}.Rate`);

                                    const amount = (
                                      (Number(quantity) || 0) *
                                      (Number(rate) || 0)
                                    ).toFixed(2);

                                    return (
                                      <tr key={field.id}>
                                        {/* ITEM NAME */}
                                        <td className="border p-2">
                                          <input
                                            type="text"
                                            placeholder="Old gold chain"
                                            className="w-full min-w-0 text-sm outline-none border-b-2 text-gray-900 py-1"
                                            {...register(`exchanges.${index}.Item_Name`)}
                                          />

                                          {errors?.exchanges?.[index]?.Item_Name && (
                                            <p className="text-red-500 text-xs mt-1">
                                              {errors.exchanges[index].Item_Name.message}
                                            </p>
                                          )}
                                        </td>

                                        {/* QUANTITY */}
                                        <td className="border p-2">
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Qty"
                                            className="w-full min-w-0 text-xs sm:text-sm outline-none border-b-2 text-gray-900 py-1"
                                            {...quantityField}
                                            onChange={(e) => {
                                              const value = e.target.value.replace(/[^0-9.]/g, "");
                                              const parts = value.split(".");
                                              const sanitized =
                                                parts.length > 2
                                                  ? parts[0] + "." + parts.slice(1).join("")
                                                  : value;

                                              e.target.value = sanitized;
                                              quantityField.onChange(e);

                                              const currentRate =
                                                watch(`exchanges.${index}.Rate`);

                                              setValue(
                                                `exchanges.${index}.Amount`,
                                                (
                                                  (Number(sanitized) || 0) *
                                                  (Number(currentRate) || 0)
                                                ).toFixed(2),
                                                { shouldDirty: true, shouldValidate: true }
                                              );
                                            }}
                                          />
                                        </td>

                                        {/* RATE */}
                                        <td className="border p-2">
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Rate"
                                            className="w-full min-w-0 text-xs sm:text-sm outline-none border-b-2 text-gray-900 py-1"
                                            {...rateField}
                                            onChange={(e) => {
                                              const value = e.target.value.replace(/[^0-9.]/g, "");
                                              const parts = value.split(".");
                                              const sanitized =
                                                parts.length > 2
                                                  ? parts[0] + "." + parts.slice(1).join("")
                                                  : value;

                                              e.target.value = sanitized;
                                              rateField.onChange(e);

                                              const currentQuantity =
                                                watch(`exchanges.${index}.Quantity`);

                                              setValue(
                                                `exchanges.${index}.Amount`,
                                                (
                                                  (Number(currentQuantity) || 0) *
                                                  (Number(sanitized) || 0)
                                                ).toFixed(2),
                                                { shouldDirty: true, shouldValidate: true }
                                              );
                                            }}
                                          />
                                        </td>

                                        {/* AMOUNT */}
                                        <td className="border p-2">
                                          <input
                                            type="text"
                                            readOnly
                                            value={amount}
                                            className="w-full min-w-0 text-xs sm:text-sm outline-none border-b-2 text-gray-900 py-1 bg-gray-50"
                                          />

                                          <input
                                            type="hidden"
                                            {...register(`exchanges.${index}.Amount`)}
                                          />
                                        </td>

                                        {/* REMOVE */}
                                        <td className="border p-2 text-center">
                                          <button
                                            type="button"
                                            onClick={() => removeExchange(index)}
                                            className="text-red-500"
                                            style={{
                                              background: "transparent",
                                              border: "none",
                                            }}
                                          >
                                            <Trash2 size={16} />
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {exchangeFields.length === 0 && (
                            <p className="text-gray-500 text-xs mb-3">
                              No old jewellery added.
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              appendExchange({
                                Item_Name: "",
                                Quantity: "",
                                Rate: "",
                                Amount: "0",
                              })
                            }
                            className="text-[#4CA1AF] text-sm font-medium hover:underline self-start mt-2"
                            style={{
                              background: "transparent",
                              border: "none",
                              padding: 0,
                            }}
                          >
                            + Add Exchange
                          </button>
                        </div>



                        {/* ===================================== */}
                        {/* PAYMENT TYPE AND PAYMENT SPLITS */}
                        {/* ===================================== */}



                        <div className="border border-gray-300 rounded-md p-3 w-full">
                          <div className="flex justify-between items-center mb-3">
                            <h5 className="font-semibold text-sm">
                              Payment Details
                            </h5>

                            <div className="text-right">
                              <span className="text-xs text-gray-500 block">
                                Net Payable
                              </span>

                              <span className="text-lg font-bold text-red-600">
                                ₹{netPayable.toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            {splitFields.map((field, index) => {
                              const rowType = watch(`splits.${index}.Payment_Type`);

                              const currentIdentifier = getRowIdentifier(
                                rowType,
                                watch(`splits.${index}.Bank_Account_Id`)
                              );

                              const amountField = register(
                                `splits.${index}.Amount`,
                                {
                                  required: "Required",
                                  validate: (v) =>
                                    (v !== "" && Number(v) > 0) ||
                                    "Enter valid amount",
                                }
                              );

                              const usedValues = splitsWatch
                                .map((s, idx) => {
                                  if (idx === index) return null;

                                  return s.Payment_Type === "Bank"
                                    ? `bank_${s.Bank_Account_Id}`
                                    : s.Payment_Type || null;
                                })
                                .filter(Boolean);

                              return (
                                <div
                                  key={field.id}
                                  className="flex flex-col gap-2 border rounded-md p-3 bg-gray-50"
                                >
                                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-start">

                                    {/* PAYMENT TYPE */}
                                    <div className="flex flex-col flex-1">
                                      <span className="text-xs text-gray-500 mb-1">
                                        Payment Type
                                      </span>

                                      <PaymentTypeSelect
                                        value={currentIdentifier || ""}
                                        banks={banks}
                                        onAddBank={() => setShowBankModal(true)}
                                        usedValues={usedValues}
                                        onChange={(val) => {
                                          if (val.startsWith("bank_")) {
                                            setValue(
                                              `splits.${index}.Payment_Type`,
                                              "Bank",
                                              {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                              }
                                            );

                                            setValue(
                                              `splits.${index}.Bank_Account_Id`,
                                              Number(val.replace("bank_", "")),
                                              {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                              }
                                            );
                                          } else {
                                            setValue(
                                              `splits.${index}.Payment_Type`,
                                              val,
                                              {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                              }
                                            );

                                            setValue(
                                              `splits.${index}.Bank_Account_Id`,
                                              null,
                                              {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                              }
                                            );
                                          }
                                        }}
                                      />

                                      {errors?.splits?.[index]?.Payment_Type && (
                                        <p className="text-red-500 text-xs mt-1">
                                          {errors.splits[index].Payment_Type.message}
                                        </p>
                                      )}
                                    </div>

                                    {/* AMOUNT - MANUAL ENTRY */}
                                    <div className="flex flex-col flex-1">
                                      <span className="text-xs text-gray-500 mb-1">
                                        Amount
                                      </span>

                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        placeholder="Enter Amount"
                                        style={{
                                          marginBottom: "0px",
                                          width: "80%",
                                        }}
                                        className="border rounded-md px-2 py-1.5 bg-white"
                                        {...amountField}
                                        onChange={(e) => {
                                          e.target.value = sanitizeAmount(e.target.value);
                                          amountField.onChange(e);
                                          clearErrors(`splits.${index}.Amount`);
                                        }}
                                      />

                                      {errors?.splits?.[index]?.Amount && (
                                        <p className="text-red-500 text-xs mt-1">
                                          {errors.splits[index].Amount.message}
                                        </p>
                                      )}
                                    </div>

                                    {/* REMOVE PAYMENT */}
                                    {splitFields.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => removeSplit(index)}
                                        className="text-gray-500 mt-4"
                                        style={{
                                          background: "transparent",
                                          border: "none",
                                        }}
                                      >
                                        <Trash2 size={18} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}

                            {/* ADD ANOTHER PAYMENT */}
                            <button
                              type="button"
                              onClick={() =>
                                appendSplit({
                                  Payment_Type: "",
                                  Bank_Account_Id: null,
                                  //Reference_Number: "",
                                  Amount: "",
                                })
                              }
                              className="text-[#4CA1AF] text-sm font-medium hover:underline self-start"
                              style={{
                                background: "transparent",
                                border: "none",
                                padding: 0,
                              }}
                            >
                              + Add Payment Type
                            </button>
                          </div>
                        </div>

                      </div>
                      <div className="grid grid-cols-2 gap-10">
                        <div>
                          <TermsAndConditionsSelector
                            termsList={termsTemplates}
                            applicable="Sale_Invoice"
                            value={watch("Terms_Conditions_Id")}
                            onChange={({ Terms_Conditions_Id, Terms_Conditions_Description }) => {
                              setValue("Terms_Conditions_Id", Terms_Conditions_Id, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });

                              setValue(
                                "Terms_Conditions_Description",
                                Terms_Conditions_Description,
                                {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                }
                              );
                            }}
                            onRefresh={() => dispatch(termsConditionsApi.util.invalidateTags(["Terms"]))}
                          />
                        </div>
                        {saleMode === "Credit" && (
                          <div className="flex flex-col gap-10">
                            <div
                              //style={{ width: "100%" }} 
                              style={{ width: "100%" }}
                              //className="flex items-center  gap-3 relative "
                              className="flex items-center gap-4"
                            >

                              <div className="flex items-center gap-2 relative">

                                {/* <input
                                  type="checkbox"


                                  id="totalReceivedCheck"
                                  className="w-4 h-4 cursor-pointer"
                                  //disabled={splitsWatch.length > 1}   // 🔹 add this

                                  onChange={(e) => {

                                    const isChecked = e.target.checked;
                                    const totalAmount = parseFloat(watch("Total_Amount"));

                                    // 🧠 If no total amount entered, do nothing
                                    if (!totalAmount || isNaN(totalAmount)) {
                                      // Optional: visually reset the checkbox


                                      // Clear both fields to stay consistent
                                      setValue("Total_Received", "");
                                      setValue("Balance_Due", "");
                                      // if (splitsWatch.length === 1) {
                                      //   setValue("splits.0.Amount", "", { shouldValidate: true, shouldDirty: true });
                                      // }
                                      return;
                                    }

                                    if (isChecked) {
                                      // ✅ Set Total_Received = Total_Amount, Balance_Due = 0
                                      setValue("Total_Received", totalAmount.toFixed(2));
                                      setValue("Balance_Due", 0);
                                    } else {
                                      // ✅ When unchecked, restore Balance_Due = Total_Amount
                                      setValue("Total_Received", "");
                                      setValue("Balance_Due", totalAmount.toFixed(2));
                                    }
                                    // if (splitsWatch.length === 1) {
                                    //   setValue(
                                    //     "splits.0.Amount",
                                    //     isChecked ? totalAmount.toFixed(2) : "",
                                    //     { shouldValidate: true, shouldDirty: true }
                                    //   );
                                    // }
                                  }}
                                /> */}
                                <span
                                  htmlFor="totalReceivedCheck"
                                  className="font-medium whitespace-nowrap"
                                >
                                  Total Received
                                </span>

                              </div>


                              <input
                                type="text"
                                {...register("Total_Received")}
                                style={{ marginBottom: "0px", height: "1rem", width: "100%" }}
                                //readOnly={splitsWatch.length > 1}
                                readOnly
                                // onChange={(e) => {
                                //   //if (splitsWatch.length > 1) return;
                                //   let val = e.target.value.replace(/[^0-9.]/g, "");

                                //   // Allow only one dot
                                //   const parts = val.split(".");
                                //   if (parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");

                                //   // Limit to 2 decimals
                                //   if (val.includes(".")) {
                                //     const [int, dec] = val.split(".");
                                //     val = int + "." + dec.slice(0, 2);
                                //   }

                                //   e.target.value = val;
                                //   setValue("Total_Received", val);

                                //   const totalReceived = parseFloat(val || 0);
                                //   const totalAmount = parseFloat(watch("Total_Amount") || 0);
                                //   setValue("Balance_Due", (totalAmount - totalReceived).toFixed(2));
                                //   // if (splitsWatch.length === 1) {
                                //   //   const val = e.target.value;
                                //   //   setValue("splits.0.Amount", val, { shouldValidate: true, shouldDirty: true });
                                //   // }
                                //   //clearErrors("splits.0.Amount"); // already there ✅
                                // }}
                                className="form-control"
                              />
                            </div>




                            <div
                              //style={{ width: "100%" }}
                              style={{ width: "100%" }}
                              className="flex items-center gap-2 "
                            //className="flex  gap-2 items-center "
                            >

                              <span className="font-medium whitespace-nowrap">Balance Due</span>
                              <input
                                style={{
                                  backgroundColor: "transparent", marginBottom: "0px",
                                  height: "1rem", width: "100%"
                                }}
                                type="text"
                                className="form-control  "
                                {...register("Balance_Due")}

                                readOnly
                              />
                            </div>
                          </div>
                        )}


                      </div>


                    </div>



                  </div>

                  {/* <div>
                  
                  </div> */}

                </div>
              </div>
            </div>
            <div className="flex justify-end gap-4"
              style={{
                //flexShrink: 0,
                background: "#fff",
                borderTop: "1px solid #e2e8f0",
                padding: "8px",
              }}
            >

              <button
                type="submit"
                disabled={formValues.errorCount > 0 || isAddingSale}
                className=" text-white font-bold py-2 px-4 rounded"
                style={{ backgroundColor: "#4CA1AF" }}
              >
                {isAddingSale ? "Saving..." : "Save"}
              </button>
            </div>
          </form>

        </div>


      </div>
      {/* {showScanCodeModal && (
        <ScanCodeModal
          onClose={() => setShowScanCodeModal(false)}
          onSave={handleScanSave}
       
        />
      )} */}

      {showAddUnitModal && (
        <AddUnitModal
          onClose={() => {
            setShowAddUnitModal(false);
            setActiveUnitRow(null);
          }}
          onSave={(newUnit) => {
            setValue(
              `items.${activeUnitRow}.Item_Unit`,
              newUnit.Unit_Shorthand,
              { shouldValidate: true, shouldDirty: true }
            );

            handleRowChange(
              activeUnitRow,
              "Item_Unit",
              newUnit.Unit_Shorthand
            );

            setShowAddUnitModal(false);
            setActiveUnitRow(null);
          }}

        />
      )}
      {showItemAddModal && (
        <AddItemModal
          onClose={() => {
            setShowItemAddModal(false);

            if (activeItemRow !== null) {
              handleRowChange(activeItemRow, "itemOpen", true);
            }
          }}
          onSave={async (savedItem) => {
            if (!savedItem || typeof savedItem !== "object") {
              setShowItemAddModal(false);
              return;
            }

            await refetchItems();

            // setNewlyAddedItem(savedItem);

            // setTimeout(() => {
            //   setNewlyAddedItem(null);
            // }, 8000);

            setShowItemAddModal(false);

            // Reopen the SAME row's dropdown
            if (activeItemRow !== null) {
              handleRowChange(activeItemRow, "itemOpen", true);
            }

            setActiveItemRow(null);
          }}
        />
      )}
      {showBankModal && (
        <BankAccountModal
          mode="add"
          onClose={() => {
            setShowBankModal(false);
            dispatch(bankAccountApi.util.invalidateTags(["BankAccount"]));
          }}
          onSave={() => {
            refetchBanks();   // 🔹 refetch so new bank appears in dropdown
            setShowBankModal(false);

          }}
        />
      )}
      <style>
        {`
  /*  screens between 1000px and 640px */
  @media (max-width: 1000px) and (min-width: 641px) {

    /* Keep sale-wrapper horizontal but avoid tight spacing */
    .sale-wrapper{
      flex-direction: row !important;
      gap: 10px !important;
    }

    /* Left section slightly wider */
    .sale-left {
      width: 45% !important;
    }

    /* Right section slightly narrower */
    .sale-right {
      width: 55% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    /* Inputs must not stretch too much */
    .sale-right > div > input {
      width: 80% !important;
    }

    /* Select dropdowns also */
    .state-of-supply-class > select {
      width: 80% !important;
    }

    /* Party, Invoice, GSTIN fields */
    .party-class,
    .invoice-number-class,
    .gstin-class,
    .invoice-date-class,
    .state-of-supply-class {
      width: 100% !important;
    }
  }

@media (max-width: 640px) {

  /* Make Party + GSTIN stack vertically */
  .heading-wrapper {
    flex-direction: column !important;
    gap: 16px !important;
    width: 100% !important;
  }

  /* Fix Party container */
  .party-class {
    width: 100% !important;
  }

  /* Make Party input full width */
  .party-class input {
    width: 100% !important;
  }

  /* Dropdown fix so it does NOT go off-screen */
  // .party-class .absolute {
  //   width: 100% !important;
  //   left: 0 !important;
  // }

  /* GSTIN block full width */
  .gstin-class {
    width: 100% !important;
    justify-content: flex-start !important;
  }

  /* GSTIN input also full width */
  .gstin-class input {
    width: 80% !important;
  }
  .party-class input {
    width: 80% !important;
  }
}

  /* below 640px */
  @media (max-width: 640px) {

  .party-class{
     width: 95% !important;
  }
    .invoice-number-class,
    .gstin-class,
    .invoice-date-class,
    .state-of-supply-class {
      width: 100% !important;
    }

    .state-of-supply-class > select {
      width: 100% !important;
    }

    .sale-wrapper {
      flex-direction: column !important;
      gap: 20px !important;
    }

    .sale-left {
      width: 100% !important;
    }

    .sale-right {
      width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    .sale-right > div {
      width: 100% !important;
    }

    .sale-right > div > input {
      width: 100% !important;
    }

    .sale-input {
      width: 100% !important;
    }

    .sale-checkbox-label {
      padding-left: 30px !important;
    }
  }
        .item-dropdown-scroll {
  scrollbar-width: auto;
  scrollbar-color: #94a3b8 #f1f5f9;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
.item-dropdown-scroll::-webkit-scrollbar { width: 14px; }
.item-dropdown-scroll::-webkit-scrollbar-track { background: #f1f5f9; }
.item-dropdown-scroll::-webkit-scrollbar-thumb {
  background-color: #94a3b8;
  border-radius: 8px;
  border: 3px solid #f1f5f9;
}
.item-dropdown-scroll::-webkit-scrollbar-thumb:hover { background-color: #64748b; }
`}
      </style>

    </>

  );

}











