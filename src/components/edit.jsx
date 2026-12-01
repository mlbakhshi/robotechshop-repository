import React, { useEffect } from "react";
import { Formik, Field, Form, useFormikContext } from "formik";
import * as Yup from "yup";
import NumberFormatInput from "./NumberFormatInput";
import { apiRequest } from "../api/client";
import { useShop } from "../context/shopContext";

const ProfitCalculator = () => {
    const { values, setFieldValue } = useFormikContext();
    useEffect(() => {
        if (values.BuyPrice !== "" && values.BuyPrice !== undefined) {
            const buyPrice = parseFloat(values.BuyPrice);
            if (!Number.isNaN(buyPrice)) {
                const roundedProfit = Math.round(buyPrice * 1.3);
                if (Number(values.ReferencePrice) !== roundedProfit) {
                    setFieldValue("ReferencePrice", roundedProfit);
                }
            }
        }
    }, [values.BuyPrice, values.ReferencePrice, setFieldValue]);

    return null;
};

const Edit = ({ productToEdit = null, onClose, onSaved }) => {
    const isEditing = Boolean(productToEdit?.id);
    const { showToast } = useShop();

    const initialValues = {
        ProductName: productToEdit?.ProductName || "",
        StorageId: productToEdit?.StorageId || "",
        Category: String(productToEdit?.Category ?? ""),
        BuyCount: productToEdit?.BuyCount ?? 0,
        BuyPrice: productToEdit?.BuyPrice ?? "",
        ReferencePrice: productToEdit?.ReferencePrice ?? "",
        SalePrice: productToEdit?.SalePrice ?? "",
        Link: productToEdit?.Link && productToEdit.Link !== "undefined" ? productToEdit.Link : "",
        Description: productToEdit?.Description || "",
        ProductImg: productToEdit?.ProductImg || null,
    };

    const validationSchema = Yup.object({
        ProductName: Yup.string().required("لطفاً نام کالا را وارد کنید"),
        Category: Yup.string().required("لطفاً دسته‌بندی را انتخاب کنید"),
        BuyCount: Yup.number().typeError("عدد معتبر وارد کنید").min(0, "نمی‌تواند منفی باشد"),
    });

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const formData = new FormData();
            if (productToEdit?.id) {
                formData.append("ProductId", productToEdit.id);
            }
            formData.append("ProductName", values.ProductName);
            formData.append("StorageId", values.StorageId || "");
            formData.append("Category", values.Category);
            formData.append("BuyCount", values.BuyCount || 0);
            formData.append("BuyPrice", values.BuyPrice || 0);
            formData.append("ReferencePrice", values.ReferencePrice || 0);
            formData.append("SalePrice", values.SalePrice || 0);
            formData.append("Link", values.Link || "");
            formData.append("Description", values.Description || "");

            if (values.ProductImg instanceof File) {
                formData.append("ProductImg", values.ProductImg);
            }

            const result = await apiRequest("/api/save_product.php", {
                method: "POST",
                body: formData,
            });

            showToast(result.message || "اطلاعات کالا ذخیره شد", "success");
            if (onSaved) onSaved(result.product || values);
            if (onClose) onClose();
        } catch (err) {
            showToast(err.message || "خطا در ذخیره اطلاعات کالا", "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
        >
            {({ setFieldValue, errors, touched, isSubmitting }) => (
                <Form className="d-flex flex-column gap-3">
                    <ProfitCalculator />

                    <div className="d-flex align-items-center justify-content-between border-bottom pb-2">
                        <h2 className="h5 fw-bold mb-0">
                            {isEditing ? "ویرایش مشخصات کالا" : "ثبت کالای جدید"}
                        </h2>
                        {onClose && (
                            <button type="button" className="rt-btn rt-btn--outline rt-btn--sm" onClick={onClose}>
                                بستن
                            </button>
                        )}
                    </div>

                    <div className="row g-3">
                        <div className="col-md-6 rt-form-group mb-0">
                            <label className="rt-form-label">نام کالا *</label>
                            <Field className="rt-input" type="text" name="ProductName" placeholder="مثلاً ماژول سنسور اولتراسونیک" />
                            {touched.ProductName && errors.ProductName && (
                                <div className="text-danger small mt-1">{errors.ProductName}</div>
                            )}
                        </div>

                        <div className="col-md-3 rt-form-group mb-0">
                            <label className="rt-form-label">دسته‌بندی *</label>
                            <Field as="select" name="Category" className="rt-select">
                                <option value="">انتخاب کنید</option>
                                <option value="1">ماژول‌ها</option>
                                <option value="2">سازه‌های رباتیک</option>
                                <option value="3">سنسورها</option>
                                <option value="4">قطعات الکترونیک</option>
                                <option value="6">ابزارآلات</option>
                                <option value="7">کیت الکترونیکی</option>
                                <option value="8">باتری و جاباتری</option>
                            </Field>
                            {touched.Category && errors.Category && (
                                <div className="text-danger small mt-1">{errors.Category}</div>
                            )}
                        </div>

                        <div className="col-md-3 rt-form-group mb-0">
                            <label className="rt-form-label">تعداد موجودی انبار</label>
                            <Field className="rt-input rt-input--ltr" type="number" name="BuyCount" min="0" />
                        </div>

                        <div className="col-md-4 rt-form-group mb-0">
                            <label className="rt-form-label">قیمت خرید (تومان — فقط مدیر)</label>
                            <NumberFormatInput name="BuyPrice" placeholder="مثلاً 100,000" />
                        </div>

                        <div className="col-md-4 rt-form-group mb-0">
                            <label className="rt-form-label">قیمت مرجع ۳۰٪ سود (خودکار)</label>
                            <NumberFormatInput name="ReferencePrice" placeholder="محاسبه خودکار" />
                        </div>

                        <div className="col-md-4 rt-form-group mb-0">
                            <label className="rt-form-label">قیمت فروش به مشتری (تومان)</label>
                            <NumberFormatInput name="SalePrice" placeholder="قیمت نمایش داده‌شده به مشتری" />
                        </div>

                        <div className="col-md-6 rt-form-group mb-0">
                            <label className="rt-form-label">لینک مرجع / تامین‌کننده (اختیاری)</label>
                            <Field className="rt-input rt-input--ltr" type="text" name="Link" placeholder="https://..." />
                        </div>

                        <div className="col-md-6 rt-form-group mb-0">
                            <label className="rt-form-label">تصویر کالا</label>
                            <input
                                name="ProductImg"
                                type="file"
                                accept="image/*"
                                className="rt-input"
                                onChange={(event) => {
                                    const file = event.currentTarget.files[0];
                                    setFieldValue("ProductImg", file);
                                }}
                            />
                        </div>

                        <div className="col-12 rt-form-group mb-0">
                            <label className="rt-form-label">مشخصات و توضیحات فنی کالا (اختیاری)</label>
                            <Field
                                as="textarea"
                                rows={3}
                                name="Description"
                                className="rt-textarea"
                                placeholder="ولتاژ کاری، ابعاد، پین‌ها و توضیحات کاربردی..."
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                        {onClose && (
                            <button type="button" className="rt-btn rt-btn--outline" onClick={onClose}>
                                انصراف
                            </button>
                        )}
                        <button type="submit" className="rt-btn rt-btn--success" disabled={isSubmitting}>
                            {isSubmitting ? "در حال ذخیره..." : isEditing ? "ذخیره تغییرات" : "ثبت کالا"}
                        </button>
                    </div>
                </Form>
            )}
        </Formik>
    );
};

export default Edit;
