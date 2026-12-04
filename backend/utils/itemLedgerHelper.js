
import { syncUnitIdForLedgerRow } from "../helpers/unitSyncHelper.js";

/*
  Direction convention:
  In  = stock comes IN  (Purchase, Sale_Return, Opening_Stock)
  Out = stock goes OUT  (Sale, Purchase_Return)

  Running_Stock = previous stock + (In ? +qty : -qty)
*/
// const markUnitAsUsed = async (connection, selectedUnit) => {
//   if (!selectedUnit || selectedUnit === "None") return;

//   await connection.query(
//     `
//     UPDATE units
//     SET Is_Used = 1
//     WHERE LOWER(TRIM(Unit_Shorthand)) = LOWER(TRIM(?))
//     `,
//     [selectedUnit]
//   );
// };
const IN_TYPES  = ["Purchase", "Sale_Return", "Opening_Stock", "Add_Adjustment"];
const OUT_TYPES = ["Sale", "Purchase_Return", "Reduce_Adjustment"];

// export const recordItemLedger = async ({
//   connection,
//   itemId,
//   txnType,
//   referenceId,
//   billId     = null,
//   billNumber = null,
//   partyName,
//   quantity,        // user-entered display quantity (e.g. 500 for 500 Gm)
//    freeQuantity,   
//   selectedUnit = null,  // 🔹 unit selected in this transaction (e.g. "Gm")
//   baseQty,         // 🔹 normalized stock qty from resolveUnitAndStockDelta (e.g. 0.5)
//   rate,
//   txnDate,
//   directionOverride = null,
// }) => {

//   const [[existingRow]] = await connection.query(
//     `SELECT * FROM item_ledger
//      WHERE Item_Id = ? AND Txn_Type = ? AND Source_Id = ?
//      LIMIT 1`,
//     [itemId, txnType, referenceId]
//   );

//   const direction = directionOverride ||
//     (IN_TYPES.includes(txnType) ? "In" : "Out");

//   /* ══════════════════════════════════════
//      CASE 1 — edit: existing row found
//   ══════════════════════════════════════ */
//   if (existingRow) {
//     // const oldBaseQty  = Number(existingRow.Base_Qty ?? existingRow.Quantity);
//     // const newBaseQty  = Number(baseQty ?? quantity);
//       const oldBaseQty  = Number(existingRow.Base_Qty);
//     const newBaseQty  = Number(baseQty);
//     const baseDiff    = newBaseQty - oldBaseQty;  // 🔹 diff on Base_Qty, not Quantity

//     await connection.query(
//       `UPDATE item_ledger
//        SET
//          Quantity      = ?,
//          Free_Quantity = ?,
//          Selected_Unit = ?,
//          Base_Qty      = ?,
//          Rate          = ?,
//          Party_Name    = ?,
//          Txn_Date      = ?,
//          Bill_Id       = ?,
//          Bill_Number   = ?
//        WHERE id = ?`,
//       [
//         quantity,
//         freeQuantity??null,
//         selectedUnit ?? null,
//         newBaseQty,
//         rate ?? null,
//         partyName ?? null,
//         txnDate,
//         billId,
//         billNumber,
//         existingRow.id,
//       ]
//     );

//     // 🔹 shift uses Base_Qty diff, never display Quantity diff
//     if (baseDiff !== 0) {
//       const shift = direction === "In" ? baseDiff : -baseDiff;
//       await connection.query(
//         `UPDATE item_ledger
//          SET Running_Stock = Running_Stock + ?
//          WHERE Item_Id = ? AND id >= ?`,
//         [shift, itemId, existingRow.id]
//       );
//     }
// await syncUnitIdForLedgerRow(connection, {
//       ledgerRowId:   existingRow.id,
//       Selected_Unit: selectedUnit,
//     });
//     const [[updated]] = await connection.query(
//       `SELECT Running_Stock FROM item_ledger WHERE id = ?`,
//       [existingRow.id]
//     );
//     await markUnitAsUsed(connection, selectedUnit);
//     return Number(updated.Running_Stock);
//   }

//   /* ══════════════════════════════════════
//      CASE 2 — insert: no existing row
//   ══════════════════════════════════════ */
//   const [[lastRow]] = await connection.query(
//     `SELECT Running_Stock FROM item_ledger
//      WHERE Item_Id = ? ORDER BY id DESC LIMIT 1`,
//     [itemId]
//   );

//   const base       = Number(baseQty ?? quantity);  // 🔹 Running_Stock uses Base_Qty
//   const baseStock  = lastRow ? Number(lastRow.Running_Stock) : 0;
//   const newStock   = direction === "In"
//     ? baseStock + base
//     : baseStock - base;

//   const [insertResult] = await connection.query(
//     `
//     INSERT INTO item_ledger
// (
//   Item_Id,
//   Txn_Type,
//   Source_Id,
//   Bill_Id,
//   Bill_Number,
//   Party_Name,
//   Direction,
//   Quantity,
//   Free_Quantity,
//   Selected_Unit,
//   Base_Qty,
//   Running_Stock,
//   Rate,
//   Txn_Date
// )
// VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?)
     
//      `,
//     [
//       itemId, txnType, referenceId,
//       billId     || null,
//       billNumber || null,
//       partyName  || null,
//       direction,
//       quantity,          // display quantity — what user typed
//       freeQuantity ?? null,
//       selectedUnit ?? null,
//       base,              // normalized stock quantity
//       newStock,
//       rate ?? null,
//       txnDate,
//     ]
//   );
  
// await markUnitAsUsed(connection, selectedUnit);
// await syncUnitIdForLedgerRow(connection, {
//      ledgerRowId: insertResult.insertId,
//     Selected_Unit: selectedUnit,
//   });
//   return newStock;
// };

export const recordItemLedger = async ({
  connection,
  itemId,
  txnType,
  referenceId,
  billId = null,
  billNumber = null,
  partyName = null,
  quantity,
  selectedUnit = null,
  rate,
  txnDate,
}) => {
  const [existingRows] = await connection.execute(
    `
      SELECT id
      FROM item_ledger
      WHERE Item_Id = ?
        AND Txn_Type = ?
        AND Source_Id = ?
      LIMIT 1
    `,
    [itemId, txnType, referenceId]
  );

  // Existing ledger record: update it.
  if (existingRows.length > 0) {
    const ledgerRowId = existingRows[0].id;

    await connection.execute(
      `
        UPDATE item_ledger
        SET
          Bill_Id = ?,
          Bill_Number = ?,
          Party_Name = ?,
          Quantity = ?,
          Selected_Unit = ?,
          Rate = ?,
          Txn_Date = ?
        WHERE id = ?
      `,
      
[
  billId ?? null,
  billNumber ?? null,
  partyName ?? null,
  quantity ?? null,
  selectedUnit ?? null,
  rate ?? null,
  txnDate ?? null,
  ledgerRowId,
]

    );

    // Synchronize Selected_Unit_Id.
    await syncUnitIdForLedgerRow(connection, {
      ledgerRowId,
      Selected_Unit: selectedUnit,
    });

    return;
  }

  // New ledger record: insert it.
  const [insertResult] = await connection.execute(
    `
      INSERT INTO item_ledger (
        Item_Id,
        Txn_Type,
        Source_Id,
        Bill_Id,
        Bill_Number,
        Party_Name,
        Quantity,
        Selected_Unit,
        Rate,
        Txn_Date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
 
[
  itemId,
  txnType,
  referenceId,
  billId ?? null,
  billNumber ?? null,
  partyName ?? null,
  quantity ?? null,
  selectedUnit ?? null,
  rate ?? null,
  txnDate ?? null,
]

  );

  // Synchronize Selected_Unit_Id for the newly inserted row.
  await syncUnitIdForLedgerRow(connection, {
    ledgerRowId: insertResult.insertId,
    Selected_Unit: selectedUnit,
  });
};


// Delete the ledger record when its source transaction is deleted.
export const reverseItemLedger = async ({
  connection,
  itemId,
  txnType,
  referenceId,
}) => {
  await connection.execute(
    `
      DELETE FROM item_ledger
      WHERE Item_Id = ?
        AND Txn_Type = ?
        AND Source_Id = ?
    `,
    [itemId, txnType, referenceId]
  );
};

// export const reverseItemLedger = async ({
//   connection,
//   itemId,
//   txnType,
//   referenceId,
// }) => {
//   const [[existingRow]] = await connection.query(
//     `SELECT * FROM item_ledger
//      WHERE Item_Id = ? AND Txn_Type = ? AND Source_Id = ?
//      LIMIT 1`,
//     [itemId, txnType, referenceId]
//   );

//   if (!existingRow) return;

//   // const removedQty   = Number(existingRow.Quantity);
//   const removedQty = Number(
//   existingRow.Base_Qty ?? existingRow.Quantity
// );
//   const reverseShift = existingRow.Direction === "In"
//     ? -removedQty
//     : removedQty;

//   await connection.query(
//     `DELETE FROM item_ledger WHERE id = ?`,
//     [existingRow.id]
//   );

//   await connection.query(
//     `UPDATE item_ledger
//      SET Running_Stock = Running_Stock + ?
//      WHERE Item_Id = ? AND id > ?`,
//     [reverseShift, itemId, existingRow.id]
//   );
// };

