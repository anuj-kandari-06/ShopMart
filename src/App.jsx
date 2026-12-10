import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ProductListing from "./components/ProductListing";
import ProductDetails from "./components/ProductDetails";
import Header from "./components/Header";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import Footer from "./components/Footer";
import { CartProvider } from "./Context/CartContext";
import { AdminProvider } from "./Context/AdminContext";
import AdminLogin from "./admin/AdminLogin";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import Wishlist from "./Pages/Wishlist";
import Cart from "./Pages/Cart";
import Shipping from "./Pages/Shipping";
import EditProfile from "./Pages/EditProfile";
import OrderSuccess from "./Pages/OrderSuccess";
import MyOrders from "./Pages/MyOrders";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminOrders from "./admin/AdminOrders";
import AdminCustomers from "./admin/AdminCustomers";
import AdminCategories from "./admin/AdminCategories";
import AdminRoute from "./admin/AdminRoute";


function AppLayout() {
  const location = useLocation();
  const isShippingPage = location.pathname === "/shipping";
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isShippingPage && !isAdminPage && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/products" element={<ProductListing />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/shipping" element={<Shipping />} />
        <Route path="/profile" element={<EditProfile />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
        </Route>
      </Routes>

      {!isShippingPage && !isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AdminProvider>
          <AppLayout />
        </AdminProvider>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;