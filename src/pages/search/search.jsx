import React, { useState } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import Edit from "../../components/edit";
import AdminLayout from "../../components/ui/AdminLayout";
import { apiRequest } from "../../api/client";
import ErrorMessage from "../../components/ui/ErrorMessage";
import { formatMoney, formatNumber } from "../../utils/format";

const Search = () => {
    const [existingProduct, setExistingProduct] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const [error, setError] = useState("");

    const initialValues = { ProductName: "" };
    const validationSchema = Yup.object({
        ProductName: Yup.string().required("لطفاً نام یا کد کالا را وارد کنید"),
    });

    const handleEditClick = (product) => {
        setSelectedProduct(product);
        setShowEditForm(true);
    };

    const handleSubmit = async (values, { setSubmitting }) => {
        setError("");
        try {
            const data = await apiRequest(
                `/api/check_product.php?ProductName=${encodeURIComponent(values.ProductName.trim())}`
            );
            if (data.exists && Array.isArray(data.products) && data.products.length > 0) {
                setExistingProduct(data.products);
                setShowEditForm(false);
            } else {
                setExistingProduct([]);
                setSelectedProduct({ ProductName: values.ProductName.trim() });
                setShowEditForm(true);
            }
        } catch (err) {
            setError(err.message || "خطا در جستجوی کالا");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminLayout>
            <div className="rt-card">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                    <div>
                        <h1 className="h4 fw-bold mb-1">ثبت کالای جدید یا جستجو و ویرایش کالا</h1>
                        <p className="text-muted small mb-0">
                            ابتدا نام کالا را جستجو کنید تا از تکراری نبودن آن مطمئن شوید، یا مستقیم کالای جدید ثبت کنید.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="rt-btn rt-btn--primary"
                        onClick={() => {
                            setSelectedProduct(null);
                            setShowEditForm(true);
                        }}
                    >
                        + ثبت کالای جدید
                    </button>
                </div>

                <ErrorMessage message={error} />

                <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
                    {({ isSubmitting, errors, touched }) => (
                        <Form className="d-flex gap-2 flex-wrap align-items-start">
                            <div className="flex-grow-1">
                                <Field
                                    type="text"
                                    name="ProductName"
                                    className="rt-input"
                                    placeholder="نام کالا یا کد انبار (مثلاً ESP32 یا M_11111)..."
                                />
                                {touched.ProductName && errors.ProductName && (
                                    <div className="text-danger small mt-1">{errors.ProductName}</div>
                                )}
                            </div>
                            <button type="submit" className="rt-btn rt-btn--accent" disabled={isSubmitting}>
                                {isSubmitting ? "در حال جستجو..." : "جستجو"}
                            </button>
                        </Form>
                    )}
                </Formik>
            </div>

            {existingProduct && existingProduct.length > 0 && !showEditForm && (
                <div className="rt-card">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                        <h2 className="h6 fw-bold mb-0">
                            {formatNumber(existingProduct.length)} کالای مشابه پیدا شد
                        </h2>
                        <button
                            type="button"
                            className="rt-btn rt-btn--outline rt-btn--sm"
                            onClick={() => {
                                setSelectedProduct(null);
                                setShowEditForm(true);
                            }}
                        >
                            ثبت به‌عنوان کالای کاملاً جدید
                        </button>
                    </div>

                    <div className="rt-table-wrap">
                        <table className="rt-table">
                            <thead>
                                <tr>
                                    <th>نام کالا</th>
                                    <th>کد انبار</th>
                                    <th>دسته‌بندی</th>
                                    <th>موجودی</th>
                                    <th>قیمت خرید</th>
                                    <th>قیمت فروش</th>
                                    <th>عملیات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {existingProduct.map((product) => (
                                    <tr key={product.id}>
                                        <td className="fw-semibold">{product.ProductName}</td>
                                        <td style={{ direction: "ltr", textAlign: "right" }}>{product.StorageId}</td>
                                        <td>{product.CategoryName || product.Category}</td>
                                        <td>{formatNumber(product.BuyCount)}</td>
                                        <td>{formatMoney(product.BuyPrice)}</td>
                                        <td className="fw-bold text-primary">{formatMoney(product.SalePrice)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="rt-btn rt-btn--primary rt-btn--sm"
                                                onClick={() => handleEditClick(product)}
                                            >
                                                ویرایش
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showEditForm && (
                <div className="rt-card">
                    <Edit
                        productToEdit={selectedProduct}
                        onClose={() => setShowEditForm(false)}
                        onSaved={() => {
                            setShowEditForm(false);
                            setExistingProduct(null);
                        }}
                    />
                </div>
            )}
        </AdminLayout>
    );
};

export default Search;
