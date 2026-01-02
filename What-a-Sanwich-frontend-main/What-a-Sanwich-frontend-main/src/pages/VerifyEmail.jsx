import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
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
	Alert,
	Divider,
} from "@mui/material";
import {
	MarkEmailRead as EmailIcon,
	VpnKey as KeyIcon,
	VerifiedUser as VerifyIcon,
	Refresh as ResendIcon,
	ArrowBack as BackIcon,
} from "@mui/icons-material";

import { useAuth } from "../context/AuthContext.jsx";
import { handleVerifyEmail, handleResendOtp } from "../api/Auth";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

function VerifyEmail() {
	const [otp, setOtp] = useState("");
	const [error, setError] = useState("");
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState("");

	const [searchParams] = useSearchParams();
	const email = searchParams.get("email") || "";
	const navigate = useNavigate();

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	const { fetchMe } = useAuth();

	/* ---------------- RESEND OTP ---------------- */
	const resendOtp = async () => {
		setError("");
		startLoading("RESEND_OTP");

		try {
			await handleResendOtp(email);
			setMessage("OTP resent successfully");
			setOpen(true);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to send OTP");
		} finally {
			stopLoading();
		}
	};

	/* ---------------- VERIFY OTP ---------------- */
	const submit = async (e) => {
		e.preventDefault();
		setError("");

		startLoading("VERIFY_EMAIL");
		try {
			await handleVerifyEmail(email, otp);
			await fetchMe();
			setMessage("Email verified successfully");
			setOpen(true);

			setTimeout(() => navigate("/"), 800);
		} catch (err) {
			setError(err.response?.data?.message || "Invalid or expired OTP");
		} finally {
			stopLoading();
		}
	};

	// Custom Input Style Helper
	const inputStyle = {
		mb: 3,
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
						{["📧", "🔒", "✅", "📨"][i % 4]}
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
								<EmailIcon fontSize="large" />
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
								Verify Email
							</Typography>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.7 }}
							>
								We've sent a verification code to your email.
							</Typography>
						</Box>

						{/* ERROR ALERT */}
						{error && (
							<Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
								{error}
							</Alert>
						)}

						{/* FORM */}
						<Box component="form" onSubmit={submit} autoComplete="off">
							<TextField
								fullWidth
								label="Email Address"
								value={email}
								variant="outlined"
								InputProps={{
									readOnly: true,
									startAdornment: (
										<InputAdornment position="start">
											<EmailIcon />
										</InputAdornment>
									),
								}}
								sx={{ ...inputStyle, opacity: 0.7 }}
							/>

							<TextField
								fullWidth
								label="Enter 6-Digit OTP"
								value={otp}
								onChange={(e) => setOtp(e.target.value)}
								error={otp.length > 0 && otp.length !== 6}
								helperText={
									otp.length > 0 && otp.length !== 6
										? "OTP must be 6 digits"
										: ""
								}
								variant="outlined"
								InputProps={{
									startAdornment: (
										<InputAdornment position="start">
											<KeyIcon />
										</InputAdornment>
									),
								}}
								sx={inputStyle}
							/>

							<Button
								type="submit"
								fullWidth
								variant="contained"
								size="large"
								disabled={otp.length !== 6 || loader === "VERIFY_EMAIL"}
								startIcon={<VerifyIcon />}
								sx={{
									mb: 2,
									height: 48,
									borderRadius: 2,
									bgcolor: theme.primary,
									fontWeight: "bold",
									"&:hover": { bgcolor: "#e65100" },
								}}
							>
								{loader === "VERIFY_EMAIL" ? "Verifying..." : "Verify Email"}
							</Button>

							<Button
								fullWidth
								variant="outlined"
								onClick={resendOtp}
								disabled={loader === "RESEND_OTP"}
								startIcon={<ResendIcon />}
								sx={{
									height: 48,
									borderRadius: 2,
									color: theme.text,
									borderColor: theme.text,
								}}
							>
								{loader === "RESEND_OTP" ? "Sending..." : "Resend OTP"}
							</Button>
						</Box>

						<Divider
							sx={{
								my: 3,
								borderColor: darkMode
									? "rgba(255,255,255,0.1)"
									: "rgba(0,0,0,0.1)",
							}}
						/>

						{/* FOOTER */}
						<Box textAlign="center">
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

			<Snackbar
				open={open}
				autoHideDuration={2500}
				message={message}
				onClose={() => setOpen(false)}
				anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
			/>
		</Box>
	);
}

export default VerifyEmail;
