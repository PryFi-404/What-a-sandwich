import api from "../api/api.jsx";
const handleRegister = async (name, phone, email, password, cnfPassword) => {
	try {
		let request = await api.post("/users/register", {
			name: name,
			phone: phone,
			email: email,
			password: password,
			cnfPassword: cnfPassword,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Registration failed";
	}
};

const handleVerifyEmail = async (email, otp) => {
	try {
		let request = await api.post("/users/verifyEmail", {
			email: email,
			otp: otp,
		});
		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Verification failed";
	}
};

const handleResendOtp = async (email) => {
	try {
		let request = await api.post("/users/resendOtp", {
			email: email,
		});
		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Some Error Occured";
	}
};

const handleLogin = async (email, loginPassword) => {
	try {
		let request = await api.post("/users/login", {
			email: email,
			loginPassword: loginPassword,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Login failed";
	}
};
const handleLoginWithOtp = async (email) => {
	try {
		let request = await api.post("/users/loginWithOtp", {
			email,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Login failed";
	}
};
const handleVerifyLoginWithOtp = async (email, otp) => {
	try {
		let request = await api.post("/users/verifyLoginWithOtp", {
			email,
			otp,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Verification failed";
	}
};
const handleLogout = async () => {
	try {
		let request = await api.post("/users/logout");

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Logout failed";
	}
};
const handleForgotPassword = async (email) => {
	try {
		let request = await api.post("/users/forgotPassword", {
			email: email,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Forgot password failed";
	}
};
const handleResetPassword = async (
	email,
	resetToken,
	newPassword,
	cnfNewPassword
) => {
	try {
		let request = await api.post("/users/resetPassword", {
			email,
			resetToken,
			newPassword,
			cnfNewPassword,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Failed to reset password";
	}
};
const handleChangePassword = async (
	oldPassword,
	newPassword,
	cnfNewPassword
) => {
	try {
		let request = await api.post("/users/changePassword", {
			oldPassword,
			newPassword,
			cnfNewPassword,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Failed to Change Password";
	}
};
const handleVerifyForgotOtp = async (email, otp) => {
	try {
		let request = await api.post("/users/verifyForgotOtp", {
			email,
			otp,
		});

		return request.data;
	} catch (error) {
		throw error.response?.data?.message || "Failed to verify Forgot otp";
	}
};
const handleFetchMe = async () => {
	try {
		const request = await api.get("/users/me");
		return request.data;
	} catch (error) {
		if (error.response?.status === 401) {
			return null;
		}
		return null;
	}
};
export {
	handleRegister,
	handleLogin,
	handleLoginWithOtp,
	handleVerifyLoginWithOtp,
	handleLogout,
	handleForgotPassword,
	handleResetPassword,
	handleChangePassword,
	handleVerifyForgotOtp,
	handleFetchMe,
	handleVerifyEmail,
	handleResendOtp,
};
