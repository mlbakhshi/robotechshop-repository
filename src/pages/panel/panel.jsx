import React from "react";
import CustomNav from "../../components/CustomeNav";
import {Link} from "react-router-dom";

const Panel = () => {

  return (
    <>
      <CustomNav
          li={[
              [ <Link to="/search" className="nav-link" style={{color: "black"}}>کالای جدید</Link>],
              [ <Link to="/dolar" className="nav-link" style={{color: "black"}}>قیمت دلار</Link>],
              [ <Link to="/report" className="nav-link" style={{color: "black"}}>گزارش موجودی</Link>],
          ]}
      />
    </>
  );
};

export default Panel;