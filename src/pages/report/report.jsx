import React, { useState } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import AdminLayout from "../../components/ui/AdminLayout";
import { apiRequest } from "../../api/client";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import { formatMoney, formatNumber } from "../../utils/format";

const Report = () => {
    const [products, setProducts] = useState(null);
    const [error, setError] = useState("");

    const initialValues = { ProductCount: "5" };
    const validationSchema = Yup.object({
        ProductCount: Yup.number().typeError("عدد وارد کنید").min(0).required("لطفاً تعداد کالا را وارد کنید"),
    });

    const handleSubmit = async (values, { setSubmitting }) => {
        setError("");
        try {
            const data = await apiRequest(
                `/api/get_report.php?ProductCount=${encodeURIComponent(values.ProductCount)}`
            );
            setProducts(data.products || []);
        } catch (err) {
            setError(err.message || "خطا در دریافت گزارش");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AdminLayout>
            <div className="rt-card">
                <h1 className="h4 fw-bold mb-1">گزارش موجودی کم انبار</h1>
                <p className="text-muted small mb-3">
                    کالاهایی که موجودی آن‌ها کمتر یا مساوی عدد واردشده باشد نمایش داده می‌شوند.
                </p>

                <ErrorMessage message={error} />

                <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
                    {({ isSubmitting, errors, touched }) => (
                        <Form className="d-flex gap-2 flex-wrap align-items-end">
                            <div style={{ minWidth: 220 }}>
                                <label className="rt-form-label">حداکثر تعداد موجودی</label>
                                <Field type="number" name="ProductCount" className="rt-input rt-input--ltr" min="0" />
                                {touched.ProductCount && errors.ProductCount && (
                                    <div className="text-danger small mt-1">{errors.ProductCount}</div>
                                )}
                            </div>
                            <button type="submit" className="rt-btn rt-btn--primary" disabled={isSubmitting}>
                                {isSubmitting ? "در حال دریافت..." : "دریافت گزارش"}
                            </button>
                        </Form>
                    )}
                </Formik>
            </div>

            {products !== null && (
                <div className="rt-card">
                    {products.length === 0 ? (
                        <EmptyState title="کالایی با این شرط یافت نشد" />
                    ) : (
                        <div className="rt-table-wrap">
                            <table className="rt-table">
                                <thead>
                                    <tr>
                                        <th>نام کالا</th>
                                        <th>کد انبار</th>
                                        <th>دسته‌بندی</th>
                                        <th>موجودی فعلی</th>
                                        <th>قیمت خرید</th>
                                        <th>قیمت فروش</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td className="fw-semibold">{product.ProductName}</td>
                                            <td style={{ direction: "ltr", textAlign: "right" }}>{product.StorageId}</td>
                                            <td>{product.CategoryName || product.Category}</td>
                                            <td>
                                                <span
                                                    className={`rt-stock-badge ${
                                                        Number(product.BuyCount) === 0
                                                            ? "rt-stock-badge--out"
                                                            : "rt-stock-badge--low"
                                                    }`}
                                                >
                                                    {formatNumber(product.BuyCount)} عدد
                                                </span>
                                            </td>
                                            <td>{formatMoney(product.BuyPrice)}</td>
                                            <td className="fw-bold">{formatMoney(product.SalePrice)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </AdminLayout>
    );
};

export default Report;
