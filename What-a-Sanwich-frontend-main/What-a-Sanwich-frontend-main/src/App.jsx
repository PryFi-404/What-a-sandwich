import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";

/* ----------- Public Pages ----------- */
import Home from "./pages/Home.jsx";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import ForgotPass from "./pages/ForgotPass.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Menu from "./pages/Menu.jsx";
import AboutUs from "./pages/AboutUs.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import TermsAndCondition from "./pages/TermsAndCondition.jsx";

/* ----------- User Pages ----------- */
import Cart from "./pages/Cart.jsx";
import Profile from "./pages/Profile.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import OrderStatus from "./pages/OrderStatus.jsx";

/* ----------- Admin Pages ----------- */
import AdminPages from "./admin/AdminPages.jsx";
import Dashboard from "./admin/Dashboard.jsx";
import Order from "./admin/Orders.jsx";
import MenuAdmin from "./admin/MenuAdmin.jsx";
import EditUser from "./admin/EditUser.jsx";
import AdminProfile from "./admin/AdminProfile.jsx";
import AddTable from "./admin/AddTable.jsx";
import TakeOrderByTable from "./admin/TakeOrderByTable.jsx";

/* ----------- Chef ----------- */
import ChefPage from "./pages/ChefPage.jsx";

/* ----------- Layout / Utils ----------- */
import ProtectedRoute from "./routes/ProtectedRoutes.jsx";
import RoleRoute from "./routes/RoleRoutes.jsx";
import GlobalLoader from "./component/GlobalLoader.jsx";
import MobileNavbar from "./component/MobileNavbar.jsx";
import Navbar from "./component/Navbar.jsx";
import Footer from "./component/Footer.jsx";
import Foot from "./component/Foot.jsx";

/* ----------- Layout Wrapper for Admin ----------- */
import { Outlet } from "react-router-dom";

function AdminLayout() {
	return <Outlet />;
}

function App() {
	const cart = useSelector((state) => state.cart);

	/* -------- Persist cart -------- */
	useEffect(() => {
		localStorage.setItem("cart", JSON.stringify(cart));
	}, [cart]);

	return (
		<>
			{/* Global UI */}
			<Navbar />
			<MobileNavbar />
			<GlobalLoader />

			{/* App Routes */}
			<Routes>
				{/* ---------- PUBLIC ---------- */}
				<Route path="/" element={<Home />} />
				<Route path="/menu" element={<Menu />} />
				<Route path="/signup" element={<Signup />} />
				<Route path="/login" element={<Login />} />
				<Route path="/verify-email" element={<VerifyEmail />} />
				<Route path="/forgot-pass" element={<ForgotPass />} />
				<Route path="/resetPassword" element={<ResetPassword />} />
				<Route path="/aboutus" element={<AboutUs />} />
				<Route path="/privacyPolicy" element={<PrivacyPolicy />} />
				<Route path="/termsAndCondition" element={<TermsAndCondition />} />

				{/* ---------- USER (AUTH REQUIRED) ---------- */}
				<Route
					path="/cart"
					element={
						<ProtectedRoute>
							<Cart />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/profile"
					element={
						<ProtectedRoute>
							<Profile />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/update-user"
					element={
						<ProtectedRoute>
							<UserDashboard />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/order-status"
					element={
						<ProtectedRoute>
							<OrderStatus />
						</ProtectedRoute>
					}
				/>

				{/* ---------- ADMIN (ROLE BASED, NESTED) ---------- */}
				<Route
					path="/admin"
					element={
						<RoleRoute allowed={["admin"]}>
							<AdminLayout />
						</RoleRoute>
					}
				>
					<Route index element={<AdminPages />} />
					<Route path="dashboard" element={<Dashboard />} />
					<Route path="orders" element={<Order />} />
					<Route path="menu-admin" element={<MenuAdmin />} />
					<Route path="edit-user" element={<EditUser />} />
					<Route path="profile" element={<AdminProfile />} />
					<Route path="table" element={<AddTable />} />
					<Route path="table/:table" element={<TakeOrderByTable />} />
				</Route>

				{/* ---------- CHEF ---------- */}
				<Route
					path="/chef/orders"
					element={
						<RoleRoute allowed={["admin", "chef"]}>
							<ChefPage />
						</RoleRoute>
					}
				/>
			</Routes>

			{/* Global Footer */}
			<Footer />
			<Foot />
		</>
	);
}

export default App;
