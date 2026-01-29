import React, {useContext, useEffect} from "react";
import { Formik, Field, Form, useFormikContext } from "formik";
import * as Yup from "yup";
import NumberFormatInput from "./NumberFormatInput";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import {getCookie} from "../utility/cookie";
import {DolarContext} from "../context/DolarProvider";

// 🔹 نسخه ساده ProfitCalculator داخل Form
const ProfitCalculator = () => {
    const formik = useFormikContext();
    const { globalDolar, loading } = useContext(DolarContext);
    useEffect(() => {
        if (formik.values.ReferencePrice) {
            const referencePrice = parseFloat(formik.values.ReferencePrice);
            if (!isNaN(referencePrice)) {
                var profit = 0;
                const DolarRate = referencePrice / globalDolar;
                if(referencePrice<=2000){
                    profit = 4*DolarRate;
                }
                else if( referencePrice>2000 && referencePrice<= 10000){
                    profit = 2*DolarRate;
                }
                else if( referencePrice>10000 && referencePrice<= 100000 ){
                    profit = 1.5*DolarRate;
                }
                else if(referencePrice > 100000){
                    profit = 1.3*DolarRate;
                }
                const roundedProfit = parseFloat(profit.toFixed(2));
                formik.setFieldValue("TwentyProfit", roundedProfit);
            }
        }
    }, [formik.values.ReferencePrice]); // 🔹 فقط ReferencePrice در dependency

    return null;
};

const DolarProfitCalculator = () => {
    const formik = useFormikContext();
    const { globalDolar, loading } = useContext(DolarContext);

    useEffect(() => {
        // فقط وقتی داده‌ی دلار آماده شد و عدد معتبر بود
        if (!loading && globalDolar) {
            const twentyProfit = parseFloat(formik.values.TwentyProfit);

            if (!isNaN(twentyProfit) && !isNaN(globalDolar)) {
                const salePrice = twentyProfit * globalDolar;
                const rounded = parseFloat(salePrice.toFixed(2)); // گرد کردن برای تمیزی عدد
                console.log(parseFloat(salePrice.toFixed(2)));
                if (formik.values.SalePrice !== rounded) {
                    formik.setFieldValue("SalePrice", rounded);
                }
            }
        }
    }, [formik.values.TwentyProfit, globalDolar, loading]); // 👈 وابستگی‌ها
};

const DatePickerField = ({ field, form }) => {
    return (
        <DatePicker
            value={field.value}
            onChange={(date) => form.setFieldValue(field.name, date?.toString())}
            calendar={persian}
            locale={persian_fa}
            format="YYYY/MM/DD"
        />
    );
};
const Edit = ({ productToEdit = null, onClose, onSaved }) => {
    const isEditing = Boolean(productToEdit);
    const userId = getCookie("userId");
    const { globalDolar, loading } = useContext(DolarContext);

    const initialValues = productToEdit || {
        ProductName: "",
        StorageId: "",
        Category: "",
        Famous: "",
        BuyCount: 0,
        ReferencePrice: "",
        BuyPrice: "",
        TwentyProfit: "",
        SalePrice: "",
        ProductImg: null,
    };

    const toEnglishNumber = (str) => {
        if (!str) return str;
        const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
        return str.replace(/[۰-۹]/g, d => persianDigits.indexOf(d));
    };
    const validationSchema = Yup.object({
        // ProductName: Yup.string().required("لطفا نام کالا را وارد کنید"),
        // // StorageId: Yup.string(),
        // // Category: Yup.string().required("لطفا دسته‌بندی را وارد کنید"),
        // BuyCount: Yup.number().required("لطفا تعداد خرید را وارد کنید").positive().integer(),
        // // BuyPrice: Yup.string().required("لطفا قیمت خرید را وارد کنید"),
        // TwentyProfit: Yup.string().required("لطفا سود ۲۰ درصد را وارد کنید"),
        // SalePrice: Yup.string().required("لطفا قیمت فروش را وارد کنید"),
        // // ProductImg: Yup.mixed(),
    });

    const handleSubmit = async (values, { setSubmitting }) => {

        try {
            const formData = new FormData();
            if (productToEdit?.id) {
                formData.append("ProductId", productToEdit.id);
            }

            // بقیه اطلاعات فرم را اضافه کن
            formData.append("ProductName", values.ProductName);
            formData.append("StorageId", values.StorageId);
            formData.append("Category", values.Category);
            formData.append("BuyCount", values.BuyCount);
            formData.append("BuyPrice", values.BuyPrice);
            formData.append("ReferencePrice", values.ReferencePrice);
            formData.append("TwentyProfit", values.TwentyProfit);
            formData.append("SalePrice", values.SalePrice);

            // اگر فایل جدید انتخاب شده => append به عنوان فایل
            if (values.ProductImg instanceof File) {
                formData.append("ProductImg", values.ProductImg);
            } else if (typeof values.ProductImg === "string" && values.ProductImg !== "") {
                // اگر می‌خواهی آدرس/نام فایل قبلی را ارسال کنی (اختیاری)
                formData.append("ExistingProductImg", values.ProductImg);
            }

            // const response = await fetch("http://localhost:8080/api/save_product.php", {
            const response = await fetch(`api/save_product.php`, {
                method: "POST",
                body: formData,
            });

            const result = await response.json();
            if (result.success) {
                alert(result.message);
                if (onSaved) onSaved(result.product || values); // 🔹 callback برای بروز رسانی لیست
                if (onClose) onClose();
            } else {
                alert(result.message);
            }
        } catch (err) {
            alert("خطا در ارسال اطلاعات به سرور");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
            {({ setFieldValue }) => (
                <>
                    <Form>
                        <ProfitCalculator/> {/* 🔹 داخل Form */}
                        <DolarProfitCalculator/> {/* 🔹 داخل Form */}

                        <div className="new-product-height" style={{marginLeft: "30px", marginRight: "30px"}}>
                            <h2 style={{marginTop: "25px", marginBottom: "25px", textAlign: "center"}}>
                                {isEditing ? "ویرایش کالا" : "ثبت کالای جدید"}
                            </h2>

                            <div className="d-flex flex-row mb-3 row" style={{textAlign: "right"}}>
                                <div className="col-md-4 col-xs-12 mt-2">
                                    <label className="ml-2">نام کالا</label>
                                    <Field className="width_75" type="text" name="ProductName" placeholder="نام کالا"/>
                                </div>
                                <div className="col-md-4 col-xs-12 mt-2">
                                    <label className="ml-2">دسته‌بندی</label>
                                    <Field as="select" name="Category" className="">
                                        <option value="">انتخاب کنید</option>
                                        <option value="1">ماژول</option>
                                        <option value="2">سازه</option>
                                        <option value="3">سنسور</option>
                                        <option value="4">قطعه</option>
                                        <option value="6">ابزارآلات</option>
                                        <option value="7">کیت</option>
                                        <option value="8">باتری</option>
                                    </Field>
                                </div>
                            </div>

                            <div className="d-flex flex-row mb-3 mt-5 row" style={{textAlign: "right"}}>
                                <div className="col-md-4 col-xs-12 mt-2">
                                    <label className="ml-2">تعداد خرید</label>
                                    <Field type="text" name="BuyCount" placeholder="تعداد خرید"/>
                                </div>
                            </div>

                            <hr/>

                            <div className="d-flex flex-row mb-3 mt-5 row" style={{textAlign: "right"}}>
                                <div className="col-md-3 col-xs-12 mt-3">
                                    <label className="ml-2">قیمت خرید</label>
                                    <NumberFormatInput type="text" name="BuyPrice" placeholder="قیمت خرید"/>
                                </div>
                                <div className="col-md-3 col-xs-12 mt-3">
                                    <label className="ml-2">قیمت مرجع فروش</label>
                                    <NumberFormatInput type="text" name="ReferencePrice" placeholder="قیمت مرجع فروش"/>
                                </div>
                                <div className="col-md-3 col-xs-12 mt-3">
                                    <label className="ml-2">فروش به نرخ دلار</label>
                                    <NumberFormatInput type="text" name="TwentyProfit" placeholder="فروش به نرخ دلار"
                                                       readOnly/>
                                </div>

                                <div className="col-md-3 col-xs-12 mt-3">
                                    <label className="ml-2">قیمت فروش</label>
                                    <NumberFormatInput type="text" name="SalePrice" placeholder="قیمت فروش"/>
                                </div>
                            </div>
                            <input
                                name="ProductImg"
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    const file = event.currentTarget.files[0];
                                    setFieldValue("ProductImg", file);
                                }}
                            />
                            <div style={{marginTop: 10}}>
                                <button className="btn btn-secondary ml-1" type="button" onClick={onClose} style={{marginRight: 8}}>
                                    بستن
                                </button>

                                <button className="btn btn-success" type="submit" style={{backgroundColor: "#28a745", color: "white"}}>
                                    ذخیره تغییرات
                                </button>
                            </div>
                        </div>
                    </Form>
                </>
            )}
        </Formik>
    );
};

export default Edit;
