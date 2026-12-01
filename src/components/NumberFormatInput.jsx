import React from "react";
import { useFormikContext } from "formik";
import { toEnglishDigits } from "../utils/format";

const NumberFormatInput = ({ name, className = "rt-input rt-input--ltr", ...props }) => {
    const { setFieldValue, values } = useFormikContext();

    const handleChange = (e) => {
        const rawValue = toEnglishDigits(e.target.value).replace(/\D/g, "");
        setFieldValue(name, rawValue);
    };

    const raw = values[name];
    const formattedValue =
        raw !== undefined && raw !== null && raw !== ""
            ? String(Math.floor(Number(raw) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
            : "";

    return (
        <input
            {...props}
            className={className}
            name={name}
            value={formattedValue}
            onChange={handleChange}
        />
    );
};

export default NumberFormatInput;
