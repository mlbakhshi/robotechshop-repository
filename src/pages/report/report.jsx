import React, { useState } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import {useGlobal} from "../../context/GlobalContext";
import {Link} from "react-router-dom";
import {getCookie} from "../../utility/cookie";
import Panel from "../panel/panel";
import {useDeviceType} from "../../hook/useDeviceType";


const Report = () => {
    const [existingProduct, setExistingProduct] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const { globalValue, setGlobalValue } = useGlobal();
    const initialValues = {
        ProductCount: "",
    };
    const userId = getCookie("userId");
    const device = useDeviceType();

    const validationSchema = Yup.object({
        ProductCount: Yup.string().required("لطفا تعداد کالا را وارد کنید"),
    });

    const handleEditClick = (product) => {
        setSelectedProduct(product);
        setShowEditForm(true);
    };

    const handleSubmit = async (values, { setSubmitting }) => {

        try {
            const response = await fetch(
                // `http://localhost:8080/api/get_report.php?ProductCount=${values.ProductCount}`
                `${globalValue}/api/get_report.php?ProductCount=${(values.ProductCount)}`
            );

            const data = await response.json();

            if (data.exists && Array.isArray(data.products) && data.products.length > 0) {
                setExistingProduct(data.products);
                setShowEditForm(false);
            } else {
                setExistingProduct([]);
                setShowEditForm(true);
            }
        } catch (error) {
            alert("خطا در دریافت اطلاعات از سرور");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={`d-flex ${device === "mobile" ? "flex-column" : "flex-row"}`}>
            <div className="col-md-2">
                {userId && (
                    <Panel className="nav-item">
                        <Link to="/search" className="nav-link" style={{color: "black"}}>پنل کاربری</Link>
                    </Panel>
                )}
            </div>
            <div className="col-md-10">
                {/* 🔹 فرم جستجو */}
                <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
                    <Form>
                        <div style={{ marginLeft: "30px", marginRight: "30px" }}>
                            <h2 style={{ marginTop: "25px", marginBottom: "25px", textAlign: "center" }}>
                                گزارش گیری
                            </h2>

                            <div className="d-flex flex-row mb-3" style={{ textAlign: "right" }}>
                                <div className="col-md-8">
                                    <label className="m-1">حداکثر تعداد موجودی برای گزارش گیری</label>
                                    <Field type="text" name="ProductCount" placeholder="تعداد" />
                                </div>
                            </div>

                            <div>
                                <button type="submit"> گزارش </button>
                            </div>

                            <hr />
                        </div>
                    </Form>
                </Formik>

                {existingProduct && existingProduct.length > 0 && !showEditForm && (
                    <div style={{border: "1px solid gray", padding: "10px", marginTop: "10px",width:"90%",marginRight:"auto",marginLeft:"auto"}}>
                        <table style={{width:"100%"}}>
                            <tr style={{backgroundColor:"lightgray"}}>
                                <td>نام کالا</td>
                                <td>تعداد موجودی</td>
                            </tr>
                            {existingProduct.map((product, index) => (
                                <>
                                    <tr key={index} style={{marginBottom: "10px", padding: "5px", borderBottom: "1px solid lightgray"}}>
                                        <td>
                                            {product.ProductName}
                                        </td>
                                        <td>
                                           {product.BuyCount}
                                        </td>
                                    </tr>
                                </>
                            ))}
                        </table>
                    </div>
                )}
            </div>
        </div>
                );
};

export default Report;