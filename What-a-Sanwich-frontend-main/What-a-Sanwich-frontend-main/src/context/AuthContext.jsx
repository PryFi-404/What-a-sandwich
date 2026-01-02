import api from "../api/api.jsx";
import { createContext, useContext, useState, useEffect } from "react";
import {
	handleLogin,
	handleLoginWithOtp,
	handleVerifyLoginWithOtp,
	handleLogout,
	handleFetchMe,
} from "../api/Auth.jsx";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const isAuthenticated = !!user;

	const login = async (email, password) => {
		const res = await handleLogin(email, password);
		setUser(res.user);
	};
	const loginWithOtp = async (email) => {
		const res = await handleLoginWithOtp(email);
	};
	const verifyLoginWithOtp = async (email, otp) => {
		const res = await handleVerifyLoginWithOtp(email, otp);
		setUser(res.user);
	};
	const logout = async () => {
		await handleLogout();
		setUser(null);
	};
	const fetchMe = async () => {
		try {
			const res = await handleFetchMe();
			setUser(res?.user || null);
		} catch (err) {
			setUser(null);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchMe();
	}, []);
	return (
		<AuthContext.Provider
			value={{
				user,
				loading,
				login,
				logout,
				loginWithOtp,
				verifyLoginWithOtp,
				isAuthenticated,
				fetchMe,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};
export const useAuth = () => useContext(AuthContext);
