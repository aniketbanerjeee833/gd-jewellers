
import { z } from "zod";

const HSN_REGEX = /^\d{4,8}$/;

const digitsOnly = (fieldName, required = true) =>
  z
    .union([z.string(), z.number()])
    .transform((val) => String(val ?? "").trim())
    .refine(
      (val) => (required ? val !== "" : true),
      { message: `${fieldName} is required` }
    )
    .refine(
      (val) => val === "" || /^-?\d+(\.\d{1,2})?$/.test(val),
      { message: `${fieldName} must be a valid number` }
    )
    .transform((val) => (val === "" ? 0 : Number(val)));

const optionalDigitsOnly = (fieldName) =>
  z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((val) => String(val ?? "").trim())
    .refine(
      (val) => val === "" || /^-?\d+(\.\d{1,3})?$/.test(val),
      {
        message: `${fieldName} must be a valid number with up to 3 decimals`,
      }
    )
    .transform((val) => (val === "" ? null : Number(val)));

const paymentSplitSchema = z
  .object({
    Payment_Type: z
      .enum(["Cash", "Cheque", "Neft", "Bank"])
      .or(z.literal(""))
      .refine((val) => val !== "", {
        message: "Please select a payment type.",
      }),

    Bank_Account_Id: z
      .union([z.number(), z.string(), z.null(), z.undefined()])
      .optional(),

    Reference_Number: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((val) => val ?? ""),

    Amount: digitsOnly("Amount", true),
  })
  .refine(
    (data) =>
      data.Payment_Type !== "Bank" || !!data.Bank_Account_Id,
    {
      message: "Please select a bank account.",
      path: ["Bank_Account_Id"],
    }
  );
const exchangeSchema = z.object({
  Item_Name: z
    .string()
    .trim()
    .min(1, "Old jewellery name is required"),

  Quantity: optionalDigitsOnly("Quantity"),

  Rate: optionalDigitsOnly("Rate"),

  Amount: optionalDigitsOnly("Amount"),
});
const saleSchema = z
  .object({
    // =========================================
    // SALE MODE AND PARTY
    // =========================================

    Sale_Mode: z.enum(["Credit", "Cash"]).default("Credit"),
     Sale_Category: z
      .string()
      .trim()
      .min(1, "Sale category is required"),
    
    Sale_Per_Unit_Price: optionalDigitsOnly("Rate Per Gram"),
    Party_Name: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),

    Billing_Name: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),

    Phone_Number: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^\d{10}$/.test(value),
        {
          message: "Phone number must be exactly 10 digits",
        }
      )
      .optional(),

    Billing_Address: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),

    GSTIN: z.preprocess(
      (val) =>
        val === null || val === undefined ? "" : String(val),
      z.string().refine(
        (val) => val === "" || val.length === 15,
        {
          message: "GSTIN must be exactly 15 characters or left empty",
        }
      )
    ),

    // =========================================
    // INVOICE DETAILS
    // =========================================

    Invoice_Number: z.string().optional().default(""),

    Invoice_Number_Prefix: z
      .string()
      .optional()
      .default("None"),

    Invoice_Number_Value: z
      .union([z.string(), z.number(), z.null(), z.undefined()])
      .transform((val) => String(val ?? "").trim())
      .refine(
        (val) => val === "" || /^\d+$/.test(val),
        {
          message: "invoice_Number_Value must contain only digits",
        }
      )
      .transform((val) => (val === "" ? null : Number(val))),

    Invoice_Date: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "Invoice_Date must be a valid date",
      }),

    Delivery_Date: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "Delivery_Date must be a valid date",
      }),

    State_Of_Supply: z.string().nullable().optional(),

    // =========================================
    // TRANSACTION DISCOUNT
    // =========================================

    Transaction_Discount_Percentage: optionalDigitsOnly(
      "Transaction_Discount_Percentage"
    ),

    Transaction_Discount_Amount: optionalDigitsOnly(
      "Transaction_Discount_Amount"
    ),

    // =========================================
    // OVERALL SALE TAX
    // =========================================

    Tax_Type: z.string().optional().default("None"),

    Tax_Rate: optionalDigitsOnly("Tax_Rate"),

    Tax_Amount: digitsOnly("Tax_Amount", false).default(0),

    // =========================================
    // MAKING CHARGES
    // =========================================

    Making_Charges_Percentage: optionalDigitsOnly(
      "Making_Charges_Percentage"
    ),

    Making_Charges_Amount: optionalDigitsOnly(
      "Making_Charges_Amount"
    ),

    // =========================================
    // HUID CHARGES
    // =========================================

    Huid_Charges_Amount: optionalDigitsOnly(
      "Huid_Charges_Amount"
    ),

    Huid_Tax_Type: z.string().optional().default("None"),

    // =========================================
    // TOTALS
    // =========================================

    Total_Amount: digitsOnly("Total_Amount", false).default(0),

    Round_Off: z
      .union([z.string(), z.number()])
      .optional()
      .transform((val) => {
        if (val === "" || val === undefined || val === null) {
          return 0;
        }

        const n = Number(val);
        return isNaN(n) ? 0 : n;
      }),

    Balance_Due: digitsOnly("Balance_Due", false).default(0),

    Total_Received: z
      .string()
      .optional()
      .or(digitsOnly("Total_Received", false)),

    // =========================================
    // PAYMENT SPLITS
    // =========================================

    splits: z
      .array(paymentSplitSchema)
      .optional()
      .default([])
      .superRefine((splits, ctx) => {
        let cashSeen = false;
        const seenBankAccounts = new Set();

        splits.forEach((split, index) => {
          if (split.Payment_Type === "Cash") {
            if (cashSeen) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Only one Cash split is allowed.",
                path: [index, "Payment_Type"],
              });
            }

            cashSeen = true;
          }

          if (
            split.Payment_Type === "Bank" &&
            split.Bank_Account_Id
          ) {
            if (seenBankAccounts.has(split.Bank_Account_Id)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Each bank account can only be used once.",
                path: [index, "Bank_Account_Id"],
              });
            }

            seenBankAccounts.add(split.Bank_Account_Id);
          }
        });
      }),
exchanges: z
    .array(exchangeSchema)
    .optional()
    .default([]),
    // =========================================
    // ITEMS
    // =========================================

    items: z
      .array(
        z.object({
          Item_Id: z.string().optional().default(""),

          //Item_Category: z.string().optional().default(""),

          Item_Name: z.string().optional().default(""),

          Item_HSN: z
            .union([
              z.string(),
              z.number(),
              z.undefined(),
              z.null(),
            ])
            .transform((val) =>
              val === undefined || val === null
                ? ""
                : String(val).trim()
            )
            .refine(
              (val) => val === "" || HSN_REGEX.test(val),
              {
                message: "HSN Code must be 4-8 digits if provided",
              }
            ),

          Item_Purity: z.string().optional().default(""),

          Quantity: z.preprocess(
            (val) => {
              if (val === "" || val === undefined || val === null) {
                return 0;
              }

              const n = Number(val);
              return isNaN(n) ? 0 : n;
            },
            z.number().min(0, "Quantity cannot be negative")
          ),

          Item_Unit: z.string().optional().default(""),

          Sale_Price: z
            .union([z.string(), z.number()])
            .transform((val) => String(val ?? "").trim())
            .refine(
              (val) => val === "" || /^\d+(\.\d{0,2})?$/.test(val),
              {
                message:
                  "Sale Price must be a valid number with up to 2 decimals",
              }
            )
            .transform((val) => (val === "" ? 0 : Number(val)))
            .refine(
              (num) => num >= 0,
              {
                message: "Sale Price cannot be negative",
              }
            ),

          Amount: digitsOnly("Amount", false),
        })
      )
      .optional()
      .default([]),

    // =========================================
    // TERMS AND CONDITIONS
    // =========================================

    Terms_Conditions_Id: z
      .union([
        z.string(),
        z.number(),
        z.null(),
        z.undefined(),
      ])
      .optional()
      .transform((val) => {
        if (val === "" || val === null || val === undefined) {
          return null;
        }

        const id = Number(val);
        return Number.isInteger(id) ? id : null;
      }),

    Terms_Conditions_Description: z
      .string()
      .trim()
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    // CREDIT SALE → PARTY IS MANDATORY

    if (
      data.Sale_Mode === "Credit" &&
      !data.Party_Name?.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["Party_Name"],
        message: "Party name is required for  sale",
      });
    }

    // CASH SALE → PARTY CAN BE BLANK
  });

export default saleSchema;
