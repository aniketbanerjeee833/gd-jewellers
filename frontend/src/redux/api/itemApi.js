


// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// export const itemApi = createApi({
//   reducerPath: "itemApi",
//   baseQuery: fetchBaseQuery({
//     baseUrl: "http://localhost:4000/api/",
//     credentials: "include",
//   }),
//   tagTypes: [
//     "Item",
//     "ItemConversion",
//     "ItemLedger",
//     "ItemConversions",
//     "ItemsByCategory",
//     "Items",
//     "Category",
//     "Unit"
//   ],

//   endpoints: (builder) => ({

//     getAllItems: builder.query({
//       query: ({ page, search = "", fromDate = "", toDate = "" } = {}) => {
//         const params = new URLSearchParams();
//         if (page) params.append("page", page);
//         if (search) params.append("search", search);
//         if (fromDate) params.append("fromDate", fromDate);
//         if (toDate) params.append("toDate", toDate);

//         const queryString = params.toString();
//         return queryString
//           ? `item/get-all-items?${queryString}`
//           : `item/get-all-items`;
//       },
//       /* ✅ FIX 1 — scoped to LIST id, matches your invalidation bundle */
//       providesTags: [{ type: "Item", id: "LIST" }],
//     }),
//     getItemsForDropdown: builder.query({
//   query: ({
//     cursor = null,
//     search = "",
//     limit = 20,
//   } = {}) => {
//     const params = new URLSearchParams();

//     if (cursor) {
//       params.append("cursor", cursor);
//     }

//     if (search?.trim()) {
//       params.append(
//         "search",
//         search.trim()
//       );
//     }

//     params.append(
//       "limit",
//       limit
//     );

//     return `item/dropdown?${params.toString()}`;
//   },

//   // =====================================================
//   // IMPORTANT
//   // Search must have its own cache
//   // =====================================================

//   serializeQueryArgs: ({
//     queryArgs,
//   }) => ({
//     search:
//       queryArgs?.search?.trim() || "",
//   }),

//   // =====================================================
//   // MERGE CURSOR RESULTS
//   // =====================================================

//   merge: (
//     currentCache,
//     newData,
//     { arg }
//   ) => {

//     // New search / initial request
//     if (!arg?.cursor) {
//       return newData;
//     }

//     // Next cursor request
//     currentCache.items.push(
//       ...newData.items
//     );

//     currentCache.hasMore =
//       newData.hasMore;

//     currentCache.nextCursor =
//       newData.nextCursor;
//   },

//   // =====================================================
//   // FETCH AGAIN WHEN CURSOR OR SEARCH CHANGES
//   // =====================================================

//   forceRefetch: ({
//     currentArg,
//     previousArg,
//   }) =>
//     currentArg?.cursor !==
//       previousArg?.cursor ||
//     currentArg?.search !==
//       previousArg?.search ||
//     currentArg?.limit !==
//       previousArg?.limit,

//   providesTags: [
//     {
//       type: "Item",
//       id: "DROPDOWN",
//     },
//   ],
// }),
// getItemByName: builder.query({
//   query: (name) =>
//     `item/by-name?name=${encodeURIComponent(
//       name.trim()
//     )}`,

//   providesTags: (result) =>
//     result?.item?.Item_Id
//       ? [
//           {
//             type: "Item",
//             id: result.item.Item_Id,
//           },
//         ]
//       : [],
// }),

//     addItem: builder.mutation({
//       query: ({ body }) => ({
//         url: `item/add-item`,
//         method: "POST",
//         body,
//       }),
//       /* ✅ FIX 2 — added ItemsByCategory + ItemLedger so category view
//          and ledger view also refresh when a brand-new item is created */
//       invalidatesTags: [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),
//     importItemRows: builder.mutation({
//   query: ({ items }) => ({
//     url: "item/import-items-rows",
//     method: "POST",
//     body: { items, dryRun: false },
//   }),
//   invalidatesTags: [
//     { type: "Item", id: "LIST" },
//     { type: "ItemsByCategory", id: "LIST" },
//     { type: "ItemLedger", id: "LIST" },
//   ],
// }),
//     importItemsExcel: builder.mutation({
//   query: ({ file, dryRun = false }) => {
//     const formData = new FormData();

//     formData.append("file", file);
//     formData.append("dryRun", String(dryRun));

//     return {
//       url: "item/import-items-excel",
//       method: "POST",
//       body: formData,
//     };
//   },

//   invalidatesTags: [
//     { type: "Item", id: "LIST" },
//     { type: "ItemsByCategory", id: "LIST" },
//     { type: "ItemLedger", id: "LIST" },
//     { type: "Item", id: "DROPDOWN" },
//   ],
// }),
// validateImportRow: builder.mutation({
//   query: (body) => ({
//     url: "/item/validate-import-row",
//     method: "POST",
//     body,
//   }),
// }),

//     editItem: builder.mutation({
//       query: ({ body, Item_Id }) => ({
//         url: `item/edit-item/${Item_Id}`,
//         method: "PATCH",
//         body,
//       }),
//       /* ✅ FIX 2 — same bundle */
//       invalidatesTags: [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),

//     deleteItem: builder.mutation({
//       query: (Item_Id) => ({
//         url: `item/delete-item/${Item_Id}`,
//         method: "DELETE",
//       }),
//       /* ✅ FIX 2 — same bundle */
//       invalidatesTags: [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),

//     // getItemConversions: builder.query({
//     //   query: (Item_Id) => `/item/item-conversions/${Item_Id}`,
//     //   transformResponse: (res) => res.conversions,
//     //   providesTags: ["ItemConversions"],
//     // }),
//      getItemConversions: builder.query({
//       query: () => `/item/item-conversions`,
//       transformResponse: (res) => res.conversions,
//       providesTags: ["ItemConversions"],
//     }),

//     addItemConversion: builder.mutation({
//       query: (body) => ({
//         url: "/item/item-conversions",
//         method: "POST",
//         body,
//       }),
//       /* left as-is — conversions don't affect stock/category views directly */
//       invalidatesTags: ["ItemConversions", "Unit"],
//     }),

//     getEachItemBillAndInvoiceNumbers: builder.query({
//       query: (Item_Id) => `item/each-item-bill-and-invoice-numbers/${Item_Id}`,
//       /* ✅ FIX 3 — scoped by Item_Id instead of blanket "Item" */
//       providesTags: (result, error, Item_Id) => [{ type: "Item", id: Item_Id }],
//     }),

//     addCategory: builder.mutation({
//       query: ({ body }) => ({
//         url: `item/add-category`,
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: ["Category"],
//     }),

//     editCategory: builder.mutation({
//       query: ({ categoryId, body }) => ({
//          url: `item/edit-category/${categoryId}`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: ["Category"],
//     }),

//     getAllCategories: builder.query({
//       query: () => `item/get-all-categories`,
//       providesTags: ["Category"],
//     }),

//     getEachItemSalesPurchasesDetails: builder.query({
//       query: (Item_Id) => `item/each-item-sales-purchase-details/${Item_Id}`,
//       /* ✅ FIX 3 — scoped by Item_Id instead of blanket "Item" */
//       providesTags: (result, error, Item_Id) => [{ type: "Item", id: Item_Id }],
//     }),

//     getAllCategoriesCursor: builder.query({
//       query: ({ cursor = null, search = "", limit = 10 } = {}) => {
//         const params = new URLSearchParams();
//         if (cursor) params.append("cursor", cursor);
//         if (search?.trim()) params.append("search", search.trim());
//         params.append("limit", limit);
//         return `item/get-all-categories/cursor?${params.toString()}`;
//       },
//       serializeQueryArgs: ({ queryArgs }) => ({
//         search: queryArgs.search ?? "",
//       }),
//       merge: (currentCache, newData, { arg }) => {
//         if (!arg.cursor) {
//           return newData;
//         }
//         currentCache.categories.push(...newData.categories);
//         currentCache.hasMore = newData.hasMore;
//         currentCache.nextCursor = newData.nextCursor;
//       },
//       forceRefetch: ({ currentArg, previousArg }) =>
//         currentArg?.cursor !== previousArg?.cursor ||
//         currentArg?.search !== previousArg?.search,
//       providesTags: ["Category"],
//     }),

//   // categoryApi.js

// getItemsNotInCategory: builder.query({
//   query: (Category_Id) => ({
//     url: `/item/available-items/${Category_Id}`,
//     method: "GET",
//   }),
//   providesTags: ["Item"],
// }),
// moveItemsToCategory: builder.mutation({
//   query: (body) => ({
//     url: "/item/move-items-to-category",
//     method: "PUT",
//     body,
//   }),
//     invalidatesTags: [
//     { type: "Item", id: "LIST" },
//     { type: "ItemsByCategory", id: "LIST" },
//      { type: "Item", id: "DROPDOWN" },   // ← add
//   ],
// }),
//     getItemsByCategory: builder.query({
//       query: ({ categoryId, cursor = null, search = "" }) => {
//         const params = new URLSearchParams();
//         if (cursor) params.set("cursor", cursor);
//         if (search?.trim()) params.set("search", search.trim());
//         return `item/items-by-category/${categoryId}?${params.toString()}`;
//       },
//       serializeQueryArgs: ({ queryArgs }) => {
//         const { categoryId, search } = queryArgs;
//         return { categoryId, search };
//       },
//       merge: (currentCache, newData, { arg }) => {
//         if (!arg.cursor) {
//           return newData;
//         }
//         currentCache.items.push(...newData.items);
//         currentCache.hasMore = newData.hasMore;
//         currentCache.nextCursor = newData.nextCursor;
//       },
//       forceRefetch: ({ currentArg, previousArg }) =>
//         currentArg?.cursor !== previousArg?.cursor ||
//         currentArg?.categoryId !== previousArg?.categoryId ||
//         currentArg?.search !== previousArg?.search,

//       /* ✅ FIX 4 — THE MAIN FIX YOU ASKED ABOUT
//          was: providesTags: ["Item"]  ← too broad, ANY item change anywhere
//          resets this cursor-paginated list back to page 1.
//          now: scoped per-category + a LIST catch-all for bulk invalidation */
//       providesTags: (result, error, arg) => [
//         { type: "ItemsByCategory", id: arg.categoryId },
//         { type: "ItemsByCategory", id: "LIST" },
//       ],
//     }),

//   getAllItemsForLedger: builder.query({
//   query: ({
//     cursor = null,
//     search = "",
//     type = "",
//     limit = 10,
//   }) => {
//     const params = new URLSearchParams();

//     if (cursor) params.append("cursor", cursor);

//     if (search?.trim()) {
//       params.append("search", search.trim());
//     }

//     if (type) {
//       params.append("type", type);
//     }

//     params.append("limit", limit);

//     return `item/ledger?${params.toString()}`;
//   },

//   serializeQueryArgs: ({ queryArgs }) => ({
//     search: queryArgs.search,
//     type: queryArgs.type,
//   }),

//   merge: (currentCache, newData, { arg }) => {
//     if (!arg.cursor) {
//       return newData;
//     }
//   // const seen = new Set(currentCache.items.map((it) => it.Item_Id));
//   // newData.items.forEach((it) => {
//   //   if (!seen.has(it.Item_Id)) currentCache.items.push(it);
//   // });
//     currentCache.items.push(...newData.items);
//     currentCache.hasMore = newData.hasMore;
//     currentCache.nextCursor = newData.nextCursor;
//   },

//   forceRefetch: ({ currentArg, previousArg }) =>
//     currentArg?.cursor !== previousArg?.cursor ||
//     currentArg?.search !== previousArg?.search ||
//     currentArg?.type !== previousArg?.type||
//     currentArg?.limit !== previousArg?.limit,   // 👈 added

//   providesTags: [{ type: "ItemLedger", id: "LIST" }],
// }),
// getItemsByCode: builder.query({
//   query: (code) =>
//     `item/by-code/${encodeURIComponent(code)}`,
// }),

//     getItemBills: builder.query({
//       query: ({ Item_Id, cursor = null, search = "", date = "",limit = 10 }) => {
//         const params = new URLSearchParams();
//         if (cursor) params.set("cursor", cursor);
//         if (search?.trim()) params.set("search", search.trim());
//         if (date) params.set("date", date);
//         params.set("limit", limit);   
//         return `item/${Item_Id}/bills?${params.toString()}`;
//       },
//       serializeQueryArgs: ({ queryArgs }) => {
//         const { Item_Id, search, date } = queryArgs;
//         return { Item_Id, search, date };
//       },
//       merge: (currentCache, newData, { arg }) => {
//         if (!arg.cursor) {
//           return newData;
//         }
//         // currentCache.transactions.push(...newData.transactions);
//          const seen = new Set(currentCache.transactions.map((t) => t.Ledger_Id));
//   newData.transactions.forEach((t) => {
//     if (!seen.has(t.Ledger_Id)) currentCache.transactions.push(t);
//   });
//         currentCache.nextCursor = newData.nextCursor;
//         currentCache.hasMore = newData.hasMore;
//         if (newData.item) {
//           currentCache.item = newData.item;
//         }
//       },
//       forceRefetch: ({ currentArg, previousArg }) =>
//         currentArg?.cursor !== previousArg?.cursor ||
//         currentArg?.search !== previousArg?.search ||
//         currentArg?.date !== previousArg?.date ||
//         currentArg?.Item_Id !== previousArg?.Item_Id||
//     currentArg?.limit !== previousArg?.limit,
//       /* already correctly scoped by Item_Id — no change needed */
//       providesTags: (result, error, arg) => [
//         { type: "ItemLedger", id: arg.Item_Id },
//       ],
//     }),

//     printEachItemSalesPurchasesDetailsReport: builder.mutation({
//       query: (payload) => ({
//         url: "item/print-each-item-sales-purchases-report",
//         method: "POST",
//         body: JSON.stringify(payload),
//         headers: {
//           "Content-Type": "application/json",
//         },
//         responseHandler: (response) => response.blob(),
//       }),
//     }),

//     addStockAdjustment: builder.mutation({
//       query: (body) => ({
//         url: "/item/stock-adjustment/add",
//         method: "POST",
//         body,
//       }),
//       /* ✅ FIX 2 — added ItemsByCategory so category view refreshes too */
//       invalidatesTags: (result, error, arg) => [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//         { type: "ItemLedger", id: arg.Item_Id },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),

//     editStockAdjustment: builder.mutation({
//       query: ({ id, ...body }) => ({
//         url: `/item/stock-adjustment/${id}`,
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: (result, error, arg) => [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//         { type: "ItemLedger", id: arg.Item_Id },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),

//     deleteStockAdjustment: builder.mutation({
//       query: (id) => ({
//         url: `/item/stock-adjustment/${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (result, error, payload) => [
//         { type: "Item", id: "LIST" },
//         { type: "ItemsByCategory", id: "LIST" },
//         { type: "ItemLedger", id: "LIST" },
//         { type: "ItemLedger", id: payload.Item_Id },
//          { type: "Item", id: "DROPDOWN" },   // ← add
//       ],
//     }),
//     addItemUnit: builder.mutation({
//   query: (data) => ({
//     url: "/unit/add-unit",
//     method: "POST",
//     body: data,
//   }),

//   invalidatesTags: ["Unit"],
// }),
// editItemUnit: builder.mutation({
//   query: ({ Unit_Id, ...body }) => ({
//     url: `/unit/edit-unit/${Unit_Id}`,
//     method: "PATCH",
//     body,
//   }),

//   invalidatesTags: ["Unit"],
// }),
// getAllItemUnits: builder.query({
 
//   query: () => {
//     return `unit/get-all-units`;
   
//   },
//   providesTags: ["Unit"],
// }),


// getAllItemUnitsCursor: builder.query({
//   query: ({ cursor = null, search = "", limit = 10, resetKey = 0 }) => {
//     const params = new URLSearchParams();
//     if (cursor) params.set("cursor", cursor);
//     if (search) params.set("search", search);
//     params.set("limit", limit);
//     return `/unit/get-all-units/cursor?${params.toString()}`;
//   },

//   // 🔹 resetKey included here — a new resetKey = a brand new cache entry,
//   //    completely separate from the old accumulated one
//   serializeQueryArgs: ({ queryArgs }) => {
//     const { search, resetKey } = queryArgs;
//     return { search, resetKey };
//   },

//   merge: (currentCache, newData, { arg }) => {
//     if (!arg.cursor) return newData;
//     currentCache.units.push(...newData.units);
//     currentCache.nextCursor = newData.nextCursor;
//     currentCache.hasMore = newData.hasMore;
//     currentCache.totalUnits = newData.totalUnits;
//   },

//   forceRefetch: ({ currentArg, previousArg }) =>
//     currentArg?.cursor    !== previousArg?.cursor ||
//     currentArg?.search    !== previousArg?.search ||
//     currentArg?.resetKey  !== previousArg?.resetKey,

//   providesTags: ["Unit"],
// }),

// getUnitConversions: builder.query({
//   query: ({ unitId, cursor = null, search = "" }) => {
//     const params = new URLSearchParams();

//     if (cursor) {
//       params.set("cursor", cursor);
//     }

//     if (search?.trim()) {
//       params.set("search", search.trim());
//     }

//     return `unit/${unitId}/conversions?${params.toString()}`;
//   },

//   serializeQueryArgs: ({ endpointName, queryArgs }) => {
//     return {
//       endpointName,
//       unitId: queryArgs.unitId,
//       search: queryArgs.search || "",
//     };
//   },

//   merge: (currentCache, newData, { arg }) => {
//     console.log("MERGE", {
//       cursor: arg.cursor,
//       incoming: newData.conversions?.length,
//     });

//     // FIRST PAGE → REPLACE EVERYTHING
//     if (!arg.cursor) {
//       currentCache.success = newData.success;
//       currentCache.unit = newData.unit;
//       currentCache.totalConversions = newData.totalConversions;
//       currentCache.conversions = [...newData.conversions];
//       currentCache.nextCursor = newData.nextCursor;
//       currentCache.hasMore = newData.hasMore;

//       return;
//     }

//     // NEXT PAGE → APPEND
//     const existingIds = new Set(
//       currentCache.conversions.map((c) => c.id)
//     );

//     const uniqueRows = newData.conversions.filter(
//       (c) => !existingIds.has(c.id)
//     );

//     currentCache.conversions.push(...uniqueRows);
//     currentCache.nextCursor = newData.nextCursor;
//     currentCache.hasMore = newData.hasMore;
//   },

//   forceRefetch: ({ currentArg, previousArg }) =>
//     currentArg?.cursor !== previousArg?.cursor ||
//     currentArg?.search !== previousArg?.search ||
//     currentArg?.unitId !== previousArg?.unitId,

//   providesTags: ["Unit"],
// }),

//   }),
// });

// export const {
//   useGetAllItemsQuery,
//   useGetItemsForDropdownQuery,
//   useLazyGetItemByNameQuery,
//   useAddItemMutation,
//   useImportItemsExcelMutation,
//   useImportItemRowsMutation,
//   useValidateImportRowMutation,
//   useEditItemMutation,
//   useDeleteItemMutation,
//   useGetEachItemBillAndInvoiceNumbersQuery,
//   useAddCategoryMutation,
//   useEditCategoryMutation,
//   useGetAllCategoriesQuery,
//   useGetItemsNotInCategoryQuery,
//   useMoveItemsToCategoryMutation,
//   useGetAllCategoriesCursorQuery,
//   useGetEachItemSalesPurchasesDetailsQuery,
//   usePrintEachItemSalesPurchasesDetailsReportMutation,
//   useGetItemConversionsQuery,
//   useAddItemConversionMutation,
//   useGetItemsByCategoryQuery,
//   useGetItemBillsQuery,
//   useGetAllItemsForLedgerQuery,
//   useLazyGetItemsByCodeQuery,
//   useAddStockAdjustmentMutation,
//   useEditStockAdjustmentMutation,
//   useDeleteStockAdjustmentMutation,
//   useAddItemUnitMutation,
//   useEditItemUnitMutation,
//   useGetAllItemUnitsQuery,
//   useGetAllItemUnitsCursorQuery,
//   useGetUnitConversionsQuery
// } = itemApi;


import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const itemApi = createApi({
  reducerPath: "itemApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:4000/api/",
    credentials: "include",
  }),
  tagTypes: [
    "Item",
    "ItemConversion",
    "ItemLedger",
    "ItemConversions",
    "ItemsByCategory",
    "Items",
    "Category",
    "Unit"
  ],

  endpoints: (builder) => ({

    getAllItems: builder.query({
      query: ({ page, search = "", fromDate = "", toDate = "" } = {}) => {
        const params = new URLSearchParams();
        if (page) params.append("page", page);
        if (search) params.append("search", search);
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);

        const queryString = params.toString();
        return queryString
          ? `item/get-all-items?${queryString}`
          : `item/get-all-items`;
      },
      /* ✅ FIX 1 — scoped to LIST id, matches your invalidation bundle */
      providesTags: [{ type: "Item", id: "LIST" }],
    }),
    getItemsForDropdown: builder.query({
      query: ({
        cursor = null,
        search = "",
        limit = 20,
      } = {}) => {
        const params = new URLSearchParams();

        if (cursor) {
          params.append("cursor", cursor);
        }

        if (search?.trim()) {
          params.append(
            "search",
            search.trim()
          );
        }

        params.append(
          "limit",
          limit
        );

        return `item/dropdown?${params.toString()}`;
      },

      // =====================================================
      // IMPORTANT
      // Search must have its own cache
      // =====================================================

      serializeQueryArgs: ({
        queryArgs,
      }) => ({
        search:
          queryArgs?.search?.trim() || "",
      }),

      // =====================================================
      // MERGE CURSOR RESULTS
      // =====================================================

      merge: (
        currentCache,
        newData,
        { arg }
      ) => {

        // New search / initial request
        if (!arg?.cursor) {
          return newData;
        }

        // Next cursor request
        currentCache.items.push(
          ...newData.items
        );

        currentCache.hasMore =
          newData.hasMore;

        currentCache.nextCursor =
          newData.nextCursor;
      },

      // =====================================================
      // FETCH AGAIN WHEN CURSOR OR SEARCH CHANGES
      // =====================================================

      forceRefetch: ({
        currentArg,
        previousArg,
      }) =>
        currentArg?.cursor !==
        previousArg?.cursor ||
        currentArg?.search !==
        previousArg?.search ||
        currentArg?.limit !==
        previousArg?.limit,

      providesTags: [
        {
          type: "Item",
          id: "DROPDOWN",
        },
      ],
    }),
    getItemByName: builder.query({
      query: (name) =>
        `item/by-name?name=${encodeURIComponent(
          name.trim()
        )}`,

      providesTags: (result) =>
        result?.item?.Item_Id
          ? [
            {
              type: "Item",
              id: result.item.Item_Id,
            },
          ]
          : [],
    }),

    addItem: builder.mutation({
      query: ({ body }) => ({
        url: `item/add-item`,
        method: "POST",
        body,
      }),
      /* ✅ FIX 2 — added ItemsByCategory + ItemLedger so category view
         and ledger view also refresh when a brand-new item is created */
      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),
    importItemRows: builder.mutation({
      query: ({ items }) => ({
        url: "item/import-items-rows",
        method: "POST",
        body: { items, dryRun: false },
      }),
      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
      ],
    }),
    importItemsExcel: builder.mutation({
      query: ({ file, dryRun = false }) => {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("dryRun", String(dryRun));

        return {
          url: "item/import-items-excel",
          method: "POST",
          body: formData,
        };
      },

      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "Item", id: "DROPDOWN" },
      ],
    }),
    validateImportRow: builder.mutation({
      query: (body) => ({
        url: "/item/validate-import-row",
        method: "POST",
        body,
      }),
    }),

    editItem: builder.mutation({
      query: ({ body, Item_Id }) => ({
        url: `item/edit-item/${Item_Id}`,
        method: "PATCH",
        body,
      }),
      /* ✅ FIX 2 — same bundle */
      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),

    deleteItem: builder.mutation({
      query: (Item_Id) => ({
        url: `item/delete-item/${Item_Id}`,
        method: "DELETE",
      }),
      /* ✅ FIX 2 — same bundle */
      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),

    // getItemConversions: builder.query({
    //   query: (Item_Id) => `/item/item-conversions/${Item_Id}`,
    //   transformResponse: (res) => res.conversions,
    //   providesTags: ["ItemConversions"],
    // }),
    getItemConversions: builder.query({
      query: () => `/item/item-conversions`,
      transformResponse: (res) => res.conversions,
      providesTags: ["ItemConversions"],
    }),

    addItemConversion: builder.mutation({
      query: (body) => ({
        url: "/item/item-conversions",
        method: "POST",
        body,
      }),
      /* left as-is — conversions don't affect stock/category views directly */
      invalidatesTags: ["ItemConversions", "Unit"],
    }),

    getEachItemBillAndInvoiceNumbers: builder.query({
      query: (Item_Id) => `item/each-item-bill-and-invoice-numbers/${Item_Id}`,
      /* ✅ FIX 3 — scoped by Item_Id instead of blanket "Item" */
      providesTags: (result, error, Item_Id) => [{ type: "Item", id: Item_Id }],
    }),

    addCategory: builder.mutation({
      query: ({ body }) => ({
        url: `item/add-category`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Category"],
    }),

    editCategory: builder.mutation({
      query: ({ categoryId, body }) => ({
        url: `item/edit-category/${categoryId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Category"],
    }),

    // updateCategoryRate: builder.mutation({
    //   query: ({ categoryId, body }) => ({
    //     url: `item/update-category-rate/${categoryId}`,
    //     method: "PUT",
    //     body,
    //   }),
    //   invalidatesTags: ["Category"],
    // }),

    getAllCategories: builder.query({
      query: () => `item/get-all-categories`,
      providesTags: ["Category"],
    }),

    getEachItemSalesPurchasesDetails: builder.query({
      query: (Item_Id) => `item/each-item-sales-purchase-details/${Item_Id}`,
      /* ✅ FIX 3 — scoped by Item_Id instead of blanket "Item" */
      providesTags: (result, error, Item_Id) => [{ type: "Item", id: Item_Id }],
    }),

    getAllCategoriesCursor: builder.query({
      query: ({ cursor = null, search = "", limit = 10 } = {}) => {
        const params = new URLSearchParams();
        if (cursor) params.append("cursor", cursor);
        if (search?.trim()) params.append("search", search.trim());
        params.append("limit", limit);
        return `item/get-all-categories/cursor?${params.toString()}`;
      },
      serializeQueryArgs: ({ queryArgs }) => ({
        search: queryArgs.search ?? "",
      }),
      merge: (currentCache, newData, { arg }) => {
        if (!arg.cursor) {
          return newData;
        }
        currentCache.categories.push(...newData.categories);
        currentCache.hasMore = newData.hasMore;
        currentCache.nextCursor = newData.nextCursor;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.search !== previousArg?.search,
      providesTags: ["Category"],
    }),

    // categoryApi.js

    getItemsNotInCategory: builder.query({
      query: (Category_Id) => ({
        url: `/item/available-items/${Category_Id}`,
        method: "GET",
      }),
      providesTags: ["Item"],
    }),
    moveItemsToCategory: builder.mutation({
      query: (body) => ({
        url: "/item/move-items-to-category",
        method: "PUT",
        body,
      }),
      invalidatesTags: [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),
    getItemsByCategory: builder.query({
      query: ({ categoryId, cursor = null, search = "" }) => {
        const params = new URLSearchParams();
        if (cursor) params.set("cursor", cursor);
        if (search?.trim()) params.set("search", search.trim());
        return `item/items-by-category/${categoryId}?${params.toString()}`;
      },
      serializeQueryArgs: ({ queryArgs }) => {
        const { categoryId, search } = queryArgs;
        return { categoryId, search };
      },
      merge: (currentCache, newData, { arg }) => {
        if (!arg.cursor) {
          return newData;
        }
        currentCache.items.push(...newData.items);
        currentCache.hasMore = newData.hasMore;
        currentCache.nextCursor = newData.nextCursor;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.categoryId !== previousArg?.categoryId ||
        currentArg?.search !== previousArg?.search,

      /* ✅ FIX 4 — THE MAIN FIX YOU ASKED ABOUT
         was: providesTags: ["Item"]  ← too broad, ANY item change anywhere
         resets this cursor-paginated list back to page 1.
         now: scoped per-category + a LIST catch-all for bulk invalidation */
      providesTags: (result, error, arg) => [
        { type: "ItemsByCategory", id: arg.categoryId },
        { type: "ItemsByCategory", id: "LIST" },
      ],
    }),

    getAllItemsForLedger: builder.query({
      query: ({
        cursor = null,
        search = "",
        type = "",
        limit = 10,
      }) => {
        const params = new URLSearchParams();

        if (cursor) params.append("cursor", cursor);

        if (search?.trim()) {
          params.append("search", search.trim());
        }

        if (type) {
          params.append("type", type);
        }

        params.append("limit", limit);

        return `item/ledger?${params.toString()}`;
      },

      serializeQueryArgs: ({ queryArgs }) => ({
        search: queryArgs.search,
        type: queryArgs.type,
      }),

      merge: (currentCache, newData, { arg }) => {
        if (!arg.cursor) {
          return newData;
        }
        // const seen = new Set(currentCache.items.map((it) => it.Item_Id));
        // newData.items.forEach((it) => {
        //   if (!seen.has(it.Item_Id)) currentCache.items.push(it);
        // });
        currentCache.items.push(...newData.items);
        currentCache.hasMore = newData.hasMore;
        currentCache.nextCursor = newData.nextCursor;
      },

      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.search !== previousArg?.search ||
        currentArg?.type !== previousArg?.type ||
        currentArg?.limit !== previousArg?.limit,   // 👈 added

      providesTags: [{ type: "ItemLedger", id: "LIST" }],
    }),
    getItemsByCode: builder.query({
      query: (code) =>
        `item/by-code/${encodeURIComponent(code)}`,
    }),

    getItemBills: builder.query({
      query: ({ Item_Id, cursor = null, search = "", date = "", limit = 10 }) => {
        const params = new URLSearchParams();
        if (cursor) params.set("cursor", cursor);
        if (search?.trim()) params.set("search", search.trim());
        if (date) params.set("date", date);
        params.set("limit", limit);
        return `item/${Item_Id}/bills?${params.toString()}`;
      },
      serializeQueryArgs: ({ queryArgs }) => {
        const { Item_Id, search, date } = queryArgs;
        return { Item_Id, search, date };
      },
      merge: (currentCache, newData, { arg }) => {
        if (!arg.cursor) {
          return newData;
        }
        // currentCache.transactions.push(...newData.transactions);
        const seen = new Set(currentCache.transactions.map((t) => t.Ledger_Id));
        newData.transactions.forEach((t) => {
          if (!seen.has(t.Ledger_Id)) currentCache.transactions.push(t);
        });
        currentCache.nextCursor = newData.nextCursor;
        currentCache.hasMore = newData.hasMore;
        if (newData.item) {
          currentCache.item = newData.item;
        }
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.search !== previousArg?.search ||
        currentArg?.date !== previousArg?.date ||
        currentArg?.Item_Id !== previousArg?.Item_Id ||
        currentArg?.limit !== previousArg?.limit,
      /* already correctly scoped by Item_Id — no change needed */
      providesTags: (result, error, arg) => [
        { type: "ItemLedger", id: arg.Item_Id },
      ],
    }),

    printEachItemSalesPurchasesDetailsReport: builder.mutation({
      query: (payload) => ({
        url: "item/print-each-item-sales-purchases-report",
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
        },
        responseHandler: (response) => response.blob(),
      }),
    }),

    addStockAdjustment: builder.mutation({
      query: (body) => ({
        url: "/item/stock-adjustment/add",
        method: "POST",
        body,
      }),
      /* ✅ FIX 2 — added ItemsByCategory so category view refreshes too */
      invalidatesTags: (result, error, arg) => [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "ItemLedger", id: arg.Item_Id },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),

    editStockAdjustment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/item/stock-adjustment/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "ItemLedger", id: arg.Item_Id },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),

    deleteStockAdjustment: builder.mutation({
      query: (id) => ({
        url: `/item/stock-adjustment/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, payload) => [
        { type: "Item", id: "LIST" },
        { type: "ItemsByCategory", id: "LIST" },
        { type: "ItemLedger", id: "LIST" },
        { type: "ItemLedger", id: payload.Item_Id },
        { type: "Item", id: "DROPDOWN" },   // ← add
      ],
    }),
    addItemUnit: builder.mutation({
      query: (data) => ({
        url: "/unit/add-unit",
        method: "POST",
        body: data,
      }),

      invalidatesTags: ["Unit"],
    }),
    editItemUnit: builder.mutation({
      query: ({ Unit_Id, ...body }) => ({
        url: `/unit/edit-unit/${Unit_Id}`,
        method: "PATCH",
        body,
      }),

      invalidatesTags: ["Unit"],
    }),
    getAllItemUnits: builder.query({

      query: () => {
        return `unit/get-all-units`;

      },
      providesTags: ["Unit"],
    }),


    getAllItemUnitsCursor: builder.query({
      query: ({ cursor = null, search = "", limit = 10, resetKey = 0 }) => {
        const params = new URLSearchParams();
        if (cursor) params.set("cursor", cursor);
        if (search) params.set("search", search);
        params.set("limit", limit);
        return `/unit/get-all-units/cursor?${params.toString()}`;
      },

      // 🔹 resetKey included here — a new resetKey = a brand new cache entry,
      //    completely separate from the old accumulated one
      serializeQueryArgs: ({ queryArgs }) => {
        const { search, resetKey } = queryArgs;
        return { search, resetKey };
      },

      merge: (currentCache, newData, { arg }) => {
        if (!arg.cursor) return newData;
        currentCache.units.push(...newData.units);
        currentCache.nextCursor = newData.nextCursor;
        currentCache.hasMore = newData.hasMore;
        currentCache.totalUnits = newData.totalUnits;
      },

      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.search !== previousArg?.search ||
        currentArg?.resetKey !== previousArg?.resetKey,

      providesTags: ["Unit"],
    }),

    getUnitConversions: builder.query({
      query: ({ unitId, cursor = null, search = "" }) => {
        const params = new URLSearchParams();

        if (cursor) {
          params.set("cursor", cursor);
        }

        if (search?.trim()) {
          params.set("search", search.trim());
        }

        return `unit/${unitId}/conversions?${params.toString()}`;
      },

      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        return {
          endpointName,
          unitId: queryArgs.unitId,
          search: queryArgs.search || "",
        };
      },

      merge: (currentCache, newData, { arg }) => {
        console.log("MERGE", {
          cursor: arg.cursor,
          incoming: newData.conversions?.length,
        });

        // FIRST PAGE → REPLACE EVERYTHING
        if (!arg.cursor) {
          currentCache.success = newData.success;
          currentCache.unit = newData.unit;
          currentCache.totalConversions = newData.totalConversions;
          currentCache.conversions = [...newData.conversions];
          currentCache.nextCursor = newData.nextCursor;
          currentCache.hasMore = newData.hasMore;

          return;
        }

        // NEXT PAGE → APPEND
        const existingIds = new Set(
          currentCache.conversions.map((c) => c.id)
        );

        const uniqueRows = newData.conversions.filter(
          (c) => !existingIds.has(c.id)
        );

        currentCache.conversions.push(...uniqueRows);
        currentCache.nextCursor = newData.nextCursor;
        currentCache.hasMore = newData.hasMore;
      },

      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.search !== previousArg?.search ||
        currentArg?.unitId !== previousArg?.unitId,

      providesTags: ["Unit"],
    }),

  }),
});

export const {
  useGetAllItemsQuery,
  useGetItemsForDropdownQuery,
  useLazyGetItemByNameQuery,
  useAddItemMutation,
  useImportItemsExcelMutation,
  useImportItemRowsMutation,
  useValidateImportRowMutation,
  useEditItemMutation,
  useDeleteItemMutation,
  useGetEachItemBillAndInvoiceNumbersQuery,
  useAddCategoryMutation,
  useEditCategoryMutation,
  //useUpdateCategoryRateMutation,
  useGetAllCategoriesQuery,
  useGetItemsNotInCategoryQuery,
  useMoveItemsToCategoryMutation,
  useGetAllCategoriesCursorQuery,
  useGetEachItemSalesPurchasesDetailsQuery,
  usePrintEachItemSalesPurchasesDetailsReportMutation,
  useGetItemConversionsQuery,
  useAddItemConversionMutation,
  useGetItemsByCategoryQuery,
  useGetItemBillsQuery,
  useGetAllItemsForLedgerQuery,
  useLazyGetItemsByCodeQuery,
  useAddStockAdjustmentMutation,
  useEditStockAdjustmentMutation,
  useDeleteStockAdjustmentMutation,
  useAddItemUnitMutation,
  useEditItemUnitMutation,
  useGetAllItemUnitsQuery,
  useGetAllItemUnitsCursorQuery,
  useGetUnitConversionsQuery
} = itemApi;