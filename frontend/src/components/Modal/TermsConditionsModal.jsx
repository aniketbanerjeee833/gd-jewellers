

import { useForm } from "react-hook-form";
import { X } from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   Replace these with your real RTK Query hooks
───────────────────────────────────────────────────────────────*/
// import {
//   useGetAllTermsQuery,
//   useAddTermsMutation,
//   useUpdateTermsMutation,
// } from "../api/termsApi";

const APPLICABLE_OPTIONS = [
  { key: "Sale_Invoice", label: "Sale Invoice" },
  //{ key: "Sale_Order",           label: "Sale Order" },
  //{ key: "Delivery_Challan",     label: "Delivery Challan" },
  //{ key: "Estimation_Quotation", label: "Estimation/Quotation" },
  //{ key: "Purchase_Bill", label: "Purchase Bill" },
  //{ key: "Purchase_Order",       label: "Purchase Order" },
  //{ key: "Proforma_Invoice",     label: "Proforma Invoice" },
];

const ACCENT = "#4CA1AF";

/* ═══════════════════════════════════════════════════════════════
   MODAL
═══════════════════════════════════════════════════════════════ */
export default function TermsConditionsModal({ mode = "add", initialData = null, onClose, onSave, isSaving = false }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      Title: initialData?.Title || "",
      Terms: initialData?.Terms || "",
      Sale_Invoice: initialData?.Sale_Invoice || false,
      //Sale_Order:           initialData?.Sale_Order           || false,
      //Delivery_Challan:     initialData?.Delivery_Challan     || false,
      ///Estimation_Quotation: initialData?.Estimation_Quotation || false,
      Purchase_Bill: initialData?.Purchase_Bill || false,
      //Purchase_Order:       initialData?.Purchase_Order       || false,
      //Proforma_Invoice:     initialData?.Proforma_Invoice     || false,
    },
  });

  const formValues = watch();
  const titleFilled = formValues.Title?.trim().length > 0;
  const anyApplicable = APPLICABLE_OPTIONS.some((opt) => formValues[opt.key]);
  const canSave = titleFilled && anyApplicable;

  const onSubmit = (data) => {
    if (!canSave) return;
    onSave(data);
  };

  return (
    <div
      style={{
        position: "fixed",
        marginTop: "3rem",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.3)",
        backdropFilter: "blur(4px)",
        zIndex: 50,
        padding: "1rem",
      }}
    >
      {/* 🔹 flex column + overflow-hidden + fixed max-h so header/footer never get pushed off-screen —
          only the middle "flex-1 overflow-y-auto" section scrolls, the modal shell itself never grows past 90vh */}
      <div
        className="bg-white w-full max-w-2xl rounded-lg shadow-lg flex flex-col"
        style={{ maxHeight: "90vh" }}
      >
        {/* Header — pinned, never scrolls */}
        <div className="flex justify-between items-center px-6 py-4 ">
          <h4 className="text-lg font-semibold text-gray-900">
            {mode === "add" ? "Add Terms & Conditions" : "Edit Terms & Conditions"}
          </h4>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "transparent", border: "none", cursor: "pointer" }}
          >
            <X size={20} className="text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        {/* Body — the ONLY scrollable region. min-h-0 is required for flex children to actually shrink/scroll instead of overflowing their parent */}
        <div className="flex flex-col flex-1 overflow-y-auto px-6 py-4 gap-5" style={{ minHeight: 0 }}>
          {/* Title — small */}
          <div className="flex flex-col gap-1 sm:w-1/2">
            <span className="active">Title</span>
            <input
              type="text"
              placeholder="Enter title"
              className="w-full outline-none border-b-2 text-gray-900 py-1"
              {...register("Title", { required: "Title is required" })}
            />
            {errors?.Title && <p className="text-red-500 text-xs mt-0.5">{errors.Title.message}</p>}
            {/* <p className="text-xs text-gray-500 mt-0.5">
              You can select the term based on the header you select here
            </p> */}
          </div>

          {/* Terms — fixed height, scrolls WITHIN itself, does not resize/grow the modal */}
          <div className="flex flex-col gap-1">
            <span className="active">Terms</span>
            <textarea
              rows={7}
              placeholder="Paste/Write your terms and conditions here"
              style={{
                resize: "none", // 🔹 no more free resizing — that was what blew the modal out
                height: "180px", // 🔹 fixed height
                overflowY: "auto", // 🔹 scrolls internally once content exceeds the fixed height
              }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#4CA1AF] transition-colors"
              {...register("Terms")}
            />
          </div>

          {/* Applicable For */}
          <div className="flex flex-col gap-2">
            <span className="active">Applicable For</span>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 mt-2">
              {APPLICABLE_OPTIONS.map((opt) => (
                <div key={opt.key} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                  <input
                    type="checkbox"
                    className="w-4 h-4 cursor-pointer"
                    style={{ accentColor: ACCENT }}
                    {...register(opt.key)}
                  />
                  {opt.label}
                </div>
              ))}
            </div>
            {titleFilled && !anyApplicable && (
              <p className="text-amber-500 text-xs mt-0.5">
                Please select at least one applicable type to enable Save
              </p>
            )}
          </div>
        </div>

        {/* Footer — pinned, never scrolls, always visible */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-sm font-medium bg-gray-200 hover:bg-gray-300 text-gray-700"
          >
            No, Cancel
          </button>
          <button
            type="button"
            disabled={!canSave || isSaving}
            onClick={handleSubmit(onSubmit)}
            className="px-5 py-2 rounded-lg text-sm font-medium text-white transition-opacity"
            style={{
              backgroundColor: ACCENT,
              opacity: canSave && !isSaving ? 1 : 0.4,
              cursor: canSave && !isSaving ? "pointer" : "not-allowed",
            }}
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}