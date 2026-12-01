import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.rtl.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./styles/app.css";

import Shop from "./pages/shop/shop";
import Cart from "./pages/cart/cart";
import Nav from "./components/nav";
import { AuthProvider } from "./context/AuthContext";
import { ShopContextProvider } from "./context/shopContext";
import Search from "./pages/search/search";
import Login from "./pages/login/Login";
import Register from "./pages/register/register";
import Edit from "./components/edit";
import { GlobalProvider } from "./context/GlobalContext";
import CategoryProducts from "./pages/category/CategoryProducts";
import ProductDetail from "./pages/product/ProductDetail";
import { ProductProvider } from "./context/ProductContext";
import Dolar from "./pages/dolar/dolar";
import { DolarProvider } from "./context/DolarProvider";
import Report from "./pages/report/report";
import Profile from "./pages/profile/Profile";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminSettings from "./pages/admin/AdminSettings";

function App() {
    return (
        <div className="rt-app-shell">
            <AuthProvider>
                <ShopContextProvider>
                    <DolarProvider>
                        <GlobalProvider>
                            <Router>
                                <ProductProvider>
                                    <Nav />
                                    <main className="rt-main-content">
                                        <Routes>
                                            <Route path="/shop" element={<Shop />} />
                                            <Route path="/" element={<Navigate to="/shop" replace />} />
                                            <Route path="/cart" element={<Cart />} />
                                            <Route path="/profile" element={<Profile />} />
                                            <Route path="/panel" element={<AdminOrders />} />
                                            <Route path="/admin/orders" element={<AdminOrders />} />
                                            <Route path="/admin/settings" element={<AdminSettings />} />
                                            <Route path="/search" element={<Search />} />
                                            <Route path="/report" element={<Report />} />
                                            <Route path="/login" element={<Login />} />
                                            <Route path="/register" element={<Register />} />
                                            <Route path="/edit/:id" element={<Edit />} />
                                            <Route path="/category/:categoryId" element={<CategoryProducts />} />
                                            <Route path="/product/:id" element={<ProductDetail />} />
                                            <Route path="/dolar" element={<Dolar />} />
                                        </Routes>
                                    </main>
                                </ProductProvider>
                            </Router>
                        </GlobalProvider>
                    </DolarProvider>
                </ShopContextProvider>
            </AuthProvider>
        </div>
    );
}

export default App;
