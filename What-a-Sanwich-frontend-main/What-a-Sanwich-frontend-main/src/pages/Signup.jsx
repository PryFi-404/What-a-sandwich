import React, { useState } from "react";
import {
	Snackbar,
	Button,
	TextField,
	Box,
	Typography,
	Container,
	Card,
	CardContent,
	InputAdornment,
	Divider,
	Alert,
} from "@mui/material";
import {
	Person as PersonIcon,
	Phone as PhoneIcon,
	Email as EmailIcon,
	Lock as LockIcon,
	VpnKey as KeyIcon,
	HowToReg as RegisterIcon,
} from "@mui/icons-material";

import { handleRegister } from "../api/Auth";
import { useNavigate } from "react-router-dom";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

function Signup() {
	const navigate = useNavigate();
	const { loader, startLoading, stopLoading } = useLoader();
	const { theme, darkMode } = useThemeContext();

	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [cnfPassword, setCnfPassword] = useState("");
	const [error, setError] = useState("");
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState("");

	const isPhoneValid = phone.length === 10;
	const isEmailValid = email.includes("@") && email.includes(".");
	const passwordRegex =
		/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{6,}$/;
	const isPasswordValid = passwordRegex.test(password);
	const isMatch = password === cnfPassword;

	const isFormValid =
		name && isPhoneValid && isEmailValid && isPasswordValid && isMatch;

	const submitForm = async (e) => {
		e.preventDefault();
		if (!isFormValid) return;

		setError("");
		startLoading("SIGNUP");

		try {
			const res = await handleRegister(
				name,
				phone,
				email,
				password,
				cnfPassword
			);

			setMessage("Signup successful! Check your email for OTP.");
			setOpen(true);

			setTimeout(() => {
				navigate(`/verify-email?email=${res.user.email}`);
			}, 1500);
		} catch (err) {
			setError(err || "Signup failed");
		} finally {
			stopLoading();
		}
	};

	const clickLogin = () => navigate("/login");
	const forgotPass = () => navigate("/forgot-pass");

	// Custom Input Style Helper
	const inputStyle = {
		mb: 2,
		"& .MuiOutlinedInput-root": {
			bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
			borderRadius: 2,
			"& fieldset": {
				borderColor: darkMode ? "rgba(255,255,255,0.2)" : "#e0e0e0",
			},
			"&:hover fieldset": { borderColor: theme.primary },
			"&.Mui-focused fieldset": { borderColor: theme.primary },
		},
		"& .MuiInputLabel-root": { color: theme.text },
		"& .MuiInputBase-input": { color: theme.text },
		"& .MuiInputAdornment-root": { color: theme.text },
	};

	return (
		<Box
			sx={{
				minHeight: "100vh",
				position: "relative",
				overflowX: "hidden",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				py: 5,
			}}
		>
			{/* ---------------- BACKGROUND ANIMATION ---------------- */}
			<Box
				sx={{
					position: "fixed",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					background: theme.bg,
					backgroundSize: "400% 400%",
					animation: "gradientShift 20s ease infinite",
					zIndex: -2,
					"@keyframes gradientShift": {
						"0%": { backgroundPosition: "0% 50%" },
						"50%": { backgroundPosition: "100% 50%" },
						"100%": { backgroundPosition: "0% 50%" },
					},
				}}
			/>

			{/* ---------------- FLOATING ELEMENTS ---------------- */}
			<Box
				sx={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
			>
				{[...Array(12)].map((_, i) => (
					<Box
						key={`floater-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "24px", md: "45px" },
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `float ${12 + Math.random() * 10}s linear infinite`,
							opacity: darkMode ? 0.1 : 0.05,
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{["📝", "👤", "🔑", "🛡️", "🚀", "✨"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="sm">
				<Card
					sx={{
						borderRadius: 4,
						bgcolor: theme.cardBg,
						backdropFilter: "blur(20px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
						}`,
						boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
					}}
				>
					<CardContent sx={{ p: 4 }}>
						{/* HEADER */}
						<Box textAlign="center" mb={4}>
							<Typography
								variant="h4"
								fontWeight="900"
								sx={{
									background: `linear-gradient(135deg, ${theme.primary}, #FF9800)`,
									backgroundClip: "text",
									WebkitTextFillColor: "transparent",
									mb: 1,
								}}
							>
								Create Account
							</Typography>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.7 }}
							>
								Join us to start ordering delicious food!
							</Typography>
						</Box>

						{/* ERROR ALERT */}
						{error && (
							<Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
								{error}
							</Alert>
						)}

						{/* FORM */}
						<Box component="form" onSubmit={submitForm}>
							<TextField
								fullWidth
								label="Full Name"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								sx={inputStyle}
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<PersonIcon />
										</InputAdornment>
									),
								}}
							/>

							<TextField
								fullWidth
								type="tel"
								label="Phone Number"
								value={phone}
								onChange={(e) => setPhone(e.target.value)}
								error={phone.length > 0 && !isPhoneValid}
								helperText={!isPhoneValid && phone ? "Must be 10 digits" : ""}
								required
								sx={inputStyle}
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<PhoneIcon />
										</InputAdornment>
									),
								}}
							/>

							<TextField
								fullWidth
								type="email"
								label="Email Address"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								error={email.length > 0 && !isEmailValid}
								helperText={
									!isEmailValid && email ? "Invalid email address" : ""
								}
								required
								sx={inputStyle}
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<EmailIcon />
										</InputAdornment>
									),
								}}
							/>

							<TextField
								fullWidth
								type="password"
								label="Password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								error={password.length > 0 && !isPasswordValid}
								helperText={
									password.length > 0 && !isPasswordValid
										? "Min 6 chars, Upper, Lower, Number & Symbol"
										: ""
								}
								required
								sx={inputStyle}
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<LockIcon />
										</InputAdornment>
									),
								}}
							/>

							<TextField
								fullWidth
								type="password"
								label="Confirm Password"
								value={cnfPassword}
								onChange={(e) => setCnfPassword(e.target.value)}
								error={cnfPassword.length > 0 && !isMatch}
								helperText={
									!isMatch && cnfPassword ? "Passwords do not match" : ""
								}
								required
								sx={inputStyle}
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<KeyIcon />
										</InputAdornment>
									),
								}}
							/>

							<Button
								type="submit"
								fullWidth
								variant="contained"
								size="large"
								disabled={!isFormValid || loader === "SIGNUP"}
								startIcon={<RegisterIcon />}
								sx={{
									mt: 2,
									mb: 3,
									height: 48,
									borderRadius: 2,
									bgcolor: theme.primary,
									fontWeight: "bold",
									"&:hover": { bgcolor: "#e65100" },
								}}
							>
								{loader === "SIGNUP" ? "Signing Up..." : "Sign Up"}
							</Button>
						</Box>

						<Divider
							sx={{
								mb: 3,
								borderColor: darkMode
									? "rgba(255,255,255,0.1)"
									: "rgba(0,0,0,0.1)",
							}}
						/>

						{/* FOOTER */}
						<Box
							textAlign="center"
							display="flex"
							flexDirection="column"
							gap={1}
						>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.8 }}
							>
								Already have an account?{" "}
								<span
									style={{
										cursor: "pointer",
										color: theme.primary,
										fontWeight: "bold",
									}}
									onClick={clickLogin}
								>
									Login
								</span>
							</Typography>

							<Typography
								variant="caption"
								onClick={forgotPass}
								sx={{
									cursor: "pointer",
									color: theme.text,
									opacity: 0.6,
									"&:hover": { opacity: 1, textDecoration: "underline" },
								}}
							>
								Forgot Password?
							</Typography>
						</Box>
					</CardContent>
				</Card>
			</Container>

			<Snackbar
				open={open}
				autoHideDuration={3000}
				message={message}
				onClose={() => setOpen(false)}
				anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
			/>
		</Box>
	);
}

export default Signup;
