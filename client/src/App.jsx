import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ADMIN IMPORTS
import AdminLayout from "./admin/layouts/AdminLayout";
import ProtectedRoute from "./admin/routes/ProtectedRoute";
import Login from "./admin/pages/Login";
import Dashboard from "./admin/pages/Dashboard";
import Categories from "./admin/pages/Categories";
import Products from "./admin/pages/Products";
import ReviewModeration from "./admin/pages/ReviewModeration.jsx";

// USER IMPORTS
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { NotificationProvider } from "./context/NotificationContext";

import Home from "./pages/Home";
import ProductsPage from "./pages/ProductsPage";
import ShopCategories from "./pages/ShopCategories";
import CategoryProducts from "./pages/CategoryProducts";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import LoginPage from "./pages/auth/LoginPage";
import Register from "./pages/auth/Register";
import ProtectedRouteUser from "./routes/ProtectedRouteUser";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Payment from "./pages/Payment";
import Orders from "./admin/pages/Orders";
import TrackOrder from "./pages/TrackOrder";

// USER LAYOUT
function UserLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificationProvider>
          <Router>
            <Routes>
              {/*USER ROUTES*/}

              <Route
                path="/"
                element={
                  <UserLayout>
                    <Home />
                  </UserLayout>
                }
              />

              <Route
                path="/products"
                element={
                  <UserLayout>
                    <ProductsPage />
                  </UserLayout>
                }
              />

              <Route
                path="/categories"
                element={
                  <UserLayout>
                    <ShopCategories />
                  </UserLayout>
                }
              />

              <Route
                path="/about"
                element={
                  <UserLayout>
                    <About />
                  </UserLayout>
                }
              />

              <Route
                path="/contact"
                element={
                  <UserLayout>
                    <Contact />
                  </UserLayout>
                }
              />

              <Route
                path="/track-order"
                element={
                  <UserLayout>
                    <TrackOrder />
                  </UserLayout>
                }
              />

              <Route
                path="/category/:slug"
                element={
                  <UserLayout>
                    <CategoryProducts />
                  </UserLayout>
                }
              />

              <Route
                path="/product/:id"
                element={
                  <UserLayout>
                    <ProductDetails />
                  </UserLayout>
                }
              />

              <Route
                path="/cart"
                element={
                  <ProtectedRouteUser>
                    <UserLayout>
                      <Cart />
                    </UserLayout>
                  </ProtectedRouteUser>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRouteUser>
                    <UserLayout>
                      <MyOrders />
                    </UserLayout>
                  </ProtectedRouteUser>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRouteUser>
                    <UserLayout>
                      <Wishlist />
                    </UserLayout>
                  </ProtectedRouteUser>
                }
              />
              <Route
                path="/payment"
                element={
                  <ProtectedRouteUser>
                    <UserLayout>
                      <Payment />
                    </UserLayout>
                  </ProtectedRouteUser>
                }
              />

              <Route
                path="/checkout"
                element={
                  <UserLayout>
                    <Checkout />
                  </UserLayout>
                }
              />

              <Route
                path="/success"
                element={
                  <UserLayout>
                    <OrderSuccess />
                  </UserLayout>
                }
              />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<Register />} />

              {/*ADMIN ROUTES */}

              {/* Admin Public */}
              <Route path="/admin/login" element={<Login />} />

              {/* Admin Protected */}
              <Route path="/admin" element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route
                    index
                    element={<Navigate to="/admin/dashboard" replace />}
                  />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="products" element={<Products />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="reviews" element={<ReviewModeration />} />
                </Route>
              </Route>
            </Routes>
          </Router>
        </NotificationProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
