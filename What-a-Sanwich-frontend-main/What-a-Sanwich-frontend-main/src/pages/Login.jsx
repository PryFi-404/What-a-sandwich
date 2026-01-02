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
	Divider,
	Alert,
} from "@mui/material";
import {
	Email as EmailIcon,
	Lock as LockIcon,
	VpnKey as KeyIcon,
	Login as LoginIcon,
	Smartphone as PhoneIcon,
	PersonAdd as SignupIcon,
} from "@mui/icons-material";

import { useAuth } from "../context/AuthContext";
import { handleResendOtp } from "../api/Auth";
import { useNavigate } from "react-router-dom";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

function Login() {
	const navigate = useNavigate();
	const { login, loginWithOtp, verifyLoginWithOtp, fetchMe } = useAuth();
	const { loader, startLoading, stopLoading } = useLoader();
	const { theme, darkMode } = useThemeContext();

	const [formState, setFormState] = useState(0); // 0=password, 1=send otp, 2=verify otp
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [otp, setOtp] = useState("");
	const [error, setError] = useState("");

	const isEmailValid = email.includes("@") && email.includes(".");

	const submitForm = async (e) => {
		e.preventDefault();
		setError("");

		try {
			if (formState === 0) {
				startLoading("LOGIN_PASSWORD");
				await login(email, password);
				await fetchMe();
				navigate("/");
			}

			if (formState === 1) {
				startLoading("LOGIN_SEND_OTP");
				await loginWithOtp(email);
				setFormState(2);
			}

			if (formState === 2) {
				startLoading("LOGIN_VERIFY_OTP");
				await verifyLoginWithOtp(email, otp);
				await fetchMe();
				navigate("/");
			}
		} catch (err) {
			setError(err || "Something went wrong");
		} finally {
			stopLoading();
		}
	};

	const resendOtp = async () => {
		setError("");
		startLoading("LOGIN_RESEND_OTP");
		try {
			await handleResendOtp(email);
		} catch (err) {
			setError(err || "Failed to resend OTP");
		} finally {
			stopLoading();
		}
	};

	const clickSignup = () => navigate("/signup");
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
				{[...Array(10)].map((_, i) => (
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
						{["👨‍🍳", "🍳", "🔥", "🥗", "🥘"][i % 5]}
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
								Welcome Back
							</Typography>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.7 }}
							>
								{formState === 0
									? "Login to manage your restaurant"
									: "Login via OTP verification"}
							</Typography>
						</Box>

						{/* ERROR ALERT */}
						{error && (
							<Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
								{error}
							</Alert>
						)}

						{/* ---------------- LOGIC BLOCK 1: PASSWORD LOGIN ---------------- */}
						{formState === 0 ? (
							<Box component="form" onSubmit={submitForm}>
								<TextField
									fullWidth
									label="Email Address"
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									error={email.length > 0 && !isEmailValid}
									helperText={!isEmailValid && email ? "Invalid email" : ""}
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
									label="Password"
									type="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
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

								<Box textAlign="right" mb={2}>
									<Typography
										variant="caption"
										onClick={forgotPass}
										sx={{
											cursor: "pointer",
											color: theme.primary,
											"&:hover": { textDecoration: "underline" },
										}}
									>
										Forgot Password?
									</Typography>
								</Box>

								<Button
									type="submit"
									fullWidth
									variant="contained"
									size="large"
									disabled={loader === "LOGIN_PASSWORD"}
									startIcon={<LoginIcon />}
									sx={{
										mb: 2,
										height: 48,
										borderRadius: 2,
										bgcolor: theme.primary,
										fontWeight: "bold",
										"&:hover": { bgcolor: "#e65100" },
									}}
								>
									{loader === "LOGIN_PASSWORD" ? "Logging in..." : "Login"}
								</Button>

								<Divider
									sx={{
										my: 2,
										borderColor: darkMode
											? "rgba(255,255,255,0.1)"
											: "rgba(0,0,0,0.1)",
									}}
								>
									OR
								</Divider>

								<Button
									fullWidth
									variant="outlined"
									size="large"
									onClick={() => setFormState(1)}
									startIcon={<PhoneIcon />}
									sx={{
										height: 48,
										borderRadius: 2,
										color: theme.text,
										borderColor: theme.text,
									}}
								>
									Login With OTP
								</Button>
							</Box>
						) : (
							/* ---------------- LOGIC BLOCK 2: OTP LOGIN ---------------- */
							<Box component="form" onSubmit={submitForm}>
								<TextField
									fullWidth
									label="Email Address"
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									InputProps={{
										readOnly: formState === 2,
										startAdornment: (
											<InputAdornment position="start">
												<EmailIcon />
											</InputAdornment>
										),
									}}
									required
									sx={inputStyle}
								/>

								{formState === 2 && (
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

								{/* STATE 1 BUTTONS */}
								{formState === 1 && (
									<Box mt={2}>
										<Button
											type="submit"
											fullWidth
											variant="contained"
											size="large"
											disabled={!isEmailValid || loader === "LOGIN_SEND_OTP"}
											sx={{
												mb: 2,
												height: 48,
												borderRadius: 2,
												bgcolor: theme.primary,
												fontWeight: "bold",
											}}
										>
											{loader === "LOGIN_SEND_OTP"
												? "Sending OTP..."
												: "Send OTP"}
										</Button>
										<Button
											fullWidth
											variant="text"
											onClick={() => setFormState(0)}
											sx={{ color: theme.text }}
										>
											Back to Password Login
										</Button>
									</Box>
								)}

								{/* STATE 2 BUTTONS */}
								{formState === 2 && (
									<Box mt={2}>
										<Button
											type="submit"
											fullWidth
											variant="contained"
											size="large"
											disabled={
												otp.length !== 6 || loader === "LOGIN_VERIFY_OTP"
											}
											sx={{
												mb: 2,
												height: 48,
												borderRadius: 2,
												bgcolor: theme.primary,
												fontWeight: "bold",
											}}
										>
											{loader === "LOGIN_VERIFY_OTP"
												? "Verifying..."
												: "Verify OTP"}
										</Button>

										<Button
											type="button"
											fullWidth
											variant="outlined"
											onClick={resendOtp}
											disabled={loader === "LOGIN_RESEND_OTP"}
											sx={{
												borderRadius: 2,
												color: theme.text,
												borderColor: theme.text,
											}}
										>
											{loader === "LOGIN_RESEND_OTP"
												? "Resending..."
												: "Resend OTP"}
										</Button>

										<Button
											fullWidth
											variant="text"
											onClick={() => setFormState(0)}
											sx={{ mt: 1, color: theme.text }}
										>
											Cancel
										</Button>
									</Box>
								)}
							</Box>
						)}

						{/* FOOTER */}
						<Box textAlign="center" mt={4}>
							<Typography
								variant="body2"
								color={theme.text}
								sx={{ opacity: 0.8 }}
							>
								Don't have an account?{" "}
								<span
									style={{
										cursor: "pointer",
										color: theme.primary,
										fontWeight: "bold",
									}}
									onClick={clickSignup}
								>
									Signup
								</span>
							</Typography>
						</Box>
					</CardContent>
				</Card>
			</Container>
		</Box>
	);
}

export default Login;
