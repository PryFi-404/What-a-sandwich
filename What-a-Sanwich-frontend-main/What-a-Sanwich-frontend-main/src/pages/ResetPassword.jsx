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
} from "@mui/material";
import {
	Lock as LockIcon,
	VpnKey as KeyIcon,
	Save as SaveIcon,
	LockReset as ResetIcon,
} from "@mui/icons-material";

import { handleResetPassword } from "../api/Auth.jsx";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

function ResetPassword() {
	const [password, setPassword] = useState("");
	const [cnfPassword, setCnfPassword] = useState("");
	const [error, setError] = useState("");

	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	const token = searchParams.get("token");
	const email = searchParams.get("email");

	const passwordRegex =
		/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{6,}$/;

	const isPasswordValid = passwordRegex.test(password);
	const isMatch = password === cnfPassword;
	const isFormValid = isPasswordValid && isMatch;

	const submitForm = async (e) => {
		e.preventDefault();
		setError("");

		startLoading("RESETTING_PASSWORD");
		try {
			await handleResetPassword(email, token, password, cnfPassword);
			navigate("/login");
		} catch (err) {
			console.error(err);
			setError(err || "Failed to reset password");
		} finally {
			stopLoading();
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
						{["🔐", "🔑", "🛡️", "🤐"][i % 4]}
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
								Set New Password
							</Typography>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.7 }}
							>
								Create a strong password to secure your account.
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
								type="password"
								label="New Password"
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
								startIcon={<SaveIcon />}
								disabled={!isFormValid || loader === "RESETTING_PASSWORD"}
								sx={{
									mt: 2,
									height: 48,
									borderRadius: 2,
									bgcolor: theme.primary,
									fontWeight: "bold",
									"&:hover": { bgcolor: "#e65100" },
								}}
							>
								{loader === "RESETTING_PASSWORD"
									? "Resetting Password..."
									: "Reset Password"}
							</Button>
						</Box>
					</CardContent>
				</Card>
			</Container>
		</Box>
	);
}

export default ResetPassword;
