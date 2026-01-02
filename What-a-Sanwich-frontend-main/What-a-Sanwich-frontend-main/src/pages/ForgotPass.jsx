import React, { useState } from "react";
import {
	Button,
	TextField,
	Box,
	Typography,
	Container,
	Card,
	CardContent,
	InputAdornment,
	Alert,
	IconButton,
} from "@mui/material";
import {
	Email as EmailIcon,
	VpnKey as KeyIcon,
	LockReset as ResetIcon,
	ArrowBack as BackIcon,
	Send as SendIcon,
} from "@mui/icons-material";

import { handleForgotPassword, handleVerifyForgotOtp } from "../api/Auth.jsx";
import { useNavigate } from "react-router-dom";
import { useThemeContext } from "../context/ThemeContext";

function ForgotPass() {
	const navigate = useNavigate();
	const { theme, darkMode } = useThemeContext();

	const [email, setEmail] = useState("");
	const [otp, setOtp] = useState("");
	const [formState, setFormState] = useState(0); // 0 = email, 1 = otp
	const [error, setError] = useState("");
	const [loadingEmail, setLoadingEmail] = useState(false);
	const [loadingOtp, setLoadingOtp] = useState(false);

	const isEmailValid = email.includes("@") && email.includes(".");

	const submitForm = async (e) => {
		setError("");
		try {
			e.preventDefault();
			if (formState === 0) {
				setLoadingEmail(true);
				await handleForgotPassword(email);
				setFormState(1);
			} else if (formState === 1) {
				setLoadingOtp(true);
				const res = await handleVerifyForgotOtp(email, otp);
				console.log(res);
				navigate(`/resetPassword?email=${email}&token=${res.resetToken}`);
			}
		} catch (e) {
			setError(e);
		} finally {
			setLoadingEmail(false);
			setLoadingOtp(false);
		}
	};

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
				{[...Array(8)].map((_, i) => (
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
						{["🔐", "❓", "📧", "🤔"][i % 4]}
					</Box>
				))}
			</Box>

			<Container maxWidth="xs">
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
							<Box
								sx={{
									width: 60,
									height: 60,
									borderRadius: "50%",
									bgcolor: `${theme.primary}20`,
									color: theme.primary,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									mx: "auto",
									mb: 2,
								}}
							>
								<ResetIcon fontSize="large" />
							</Box>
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
								Forgot Password?
							</Typography>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.7 }}
							>
								{formState === 0
									? "Enter your email to receive a recovery OTP."
									: "Enter the OTP sent to your email."}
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
								type="email"
								label="Email Address"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								error={email.length > 0 && !isEmailValid}
								helperText={
									!isEmailValid && email ? "Invalid email address" : ""
								}
								InputProps={{
									readOnly: formState === 1,
									startAdornment: (
										<InputAdornment position="start">
											<EmailIcon />
										</InputAdornment>
									),
								}}
								required
								sx={inputStyle}
							/>

							{formState === 1 && (
								<TextField
									fullWidth
									label="Enter OTP"
									value={otp}
									onChange={(e) => setOtp(e.target.value)}
									error={otp.length > 0 && otp.length !== 6}
									helperText={
										otp.length > 0 && otp.length !== 6
											? "OTP must be 6 digits"
											: ""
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
							)}

							<Button
								type="submit"
								fullWidth
								variant="contained"
								size="large"
								startIcon={formState === 0 ? <SendIcon /> : <ResetIcon />}
								disabled={loadingEmail || loadingOtp}
								sx={{
									mt: 2,
									height: 48,
									borderRadius: 2,
									bgcolor: theme.primary,
									fontWeight: "bold",
									"&:hover": { bgcolor: "#e65100" },
								}}
							>
								{formState === 0
									? loadingEmail
										? "Sending OTP..."
										: "Send OTP"
									: loadingOtp
									? "Verifying..."
									: "Verify OTP"}
							</Button>
						</Box>

						{/* FOOTER */}
						<Box textAlign="center" mt={3}>
							<Button
								startIcon={<BackIcon />}
								onClick={() => navigate("/login")}
								sx={{
									color: theme.text,
									textTransform: "none",
									opacity: 0.8,
									"&:hover": { opacity: 1, bgcolor: "transparent" },
								}}
							>
								Back to Login
							</Button>
						</Box>
					</CardContent>
				</Card>
			</Container>
		</Box>
	);
}

export default ForgotPass;
