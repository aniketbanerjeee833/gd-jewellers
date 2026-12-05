import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { purchaseApi } from "../../redux/api/purchaseApi";
import { saleApi } from "../../redux/api/saleApi";

import { goldItemEditSchema } from "../../schema/itemFormSchema";

import {
  itemApi,
  useAddCategoryMutation,
  useEditItemMutation,
  useGetAllCategoriesQuery,
} from "../../redux/api/itemApi";
import { createPortal } from "react-dom";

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
    resolver: zodResolver(goldItemEditSchema),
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

  return createPortal(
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
    </>,
    document.body,
  );
}
