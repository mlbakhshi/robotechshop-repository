import React, { useState, useEffect } from "react";
import moment from "moment-jalaali";

moment.loadPersian({ dialect: 'persian-modern' });

function CurrentJalaliTime() {
    const [time, setTime] = useState(moment().format("jYYYY/jMM/jDD HH:mm:ss"));

    useEffect(() => {
        const interval = setInterval(() => {
            setTime(moment().format("jYYYY/jMM/jDD HH:mm:ss"));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return <div>زمان فعلی: {time}</div>;
}

export default CurrentJalaliTime;
