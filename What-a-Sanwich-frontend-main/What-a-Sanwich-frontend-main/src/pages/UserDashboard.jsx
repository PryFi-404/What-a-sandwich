import api from "../api/api.jsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	Button,
	TextField,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	RadioGroup,
	FormControlLabel,
	Radio,
	Snackbar,
	Alert,
	Typography,
	Avatar,
	Container,
	Card,
	CardContent,
	Grid,
	IconButton,
} from "@mui/material";

import {
	Save as SaveIcon,
	Edit as EditIcon,
	Lock as LockIcon,
	Email as EmailIcon,
	Person as PersonIcon,
	Close as CloseIcon,
	VpnKey as KeyIcon,
} from "@mui/icons-material";

import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

export default function UpdateUser() {
	const navigate = useNavigate();
	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");

	const [newEmail, setNewEmail] = useState("");
	const [otp, setOtp] = useState("");
	const [resetToken, setResetToken] = useState("");

	const [passwordMode, setPasswordMode] = useState("old");

	const [oldPassword, setOldPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [cnfNewPassword, setCnfNewPassword] = useState("");

	const [emailOtpOpen, setEmailOtpOpen] = useState(false);
	const [passwordOtpOpen, setPasswordOtpOpen] = useState(false);

	const [uiError, setUiError] = useState("");
	const [uiSuccess, setUiSuccess] = useState("");

	const [avatarOpen, setAvatarOpen] = useState(false);
	const [avatars, setAvatars] = useState([]);
	const [profilePicUrl, setProfilePicUrl] = useState("");

	const handleError = (err) => {
		setUiError(err?.response?.data?.message || "Something went wrong");
	};
	const resendEmailOtp = async () => {
		requestEmailChange();
	};

	const resendPasswordOtp = async () => {
		sendPasswordOtp();
	};

	/* ---------------- LOAD PROFILE ---------------- */
	useEffect(() => {
		const loadProfile = async () => {
			startLoading("FETCH_PROFILE");
			try {
				const res = await api.post(
					"/users/fetchUserDetails",
					{},
					{ withCredentials: true }
				);
				const u = res.data.user;
				setName(u.name || "");
				setPhone(u.phone || "");
				setEmail(u.email || "");
				setProfilePicUrl(u.profilePic?.pictureUrl || "");
			} catch (err) {
				handleError(err);
			} finally {
				stopLoading();
			}
		};
		loadProfile();
	}, []);

	/* ---------------- PROFILE ---------------- */
	const updateProfile = async () => {
		startLoading("UPDATE_PROFILE");
		try {
			await api.post(
				"/users/updateUser",
				{ name: name.trim(), phone: phone.trim() },
				{ withCredentials: true }
			);
			setUiSuccess("Profile updated successfully");
			navigate("/profile");
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- AVATAR ---------------- */
	const openAvatarDialog = async () => {
		startLoading("LOAD_AVATARS");
		try {
			const res = await api.post(
				"/users/listActiveProfiles",
				{},
				{ withCredentials: true }
			);
			setAvatars(res.data.profiles || []);
			setAvatarOpen(true);
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	const selectAvatar = async (profileId, pictureUrl) => {
		startLoading("SET_AVATAR");
		try {
			await api.post(
				"/users/setProfilePic",
				{ profileId },
				{ withCredentials: true }
			);
			setProfilePicUrl(pictureUrl || "");
			setUiSuccess("Avatar updated successfully");
			setAvatarOpen(false);
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- EMAIL CHANGE ---------------- */
	const requestEmailChange = async () => {
		if (!newEmail.trim()) {
			setUiError("New email is required");
			return;
		}
		startLoading("REQUEST_EMAIL_OTP");
		try {
			await api.post(
				"/users/requestEmailChange",
				{ newEmail: newEmail.trim().toLowerCase() },
				{ withCredentials: true }
			);
			setUiSuccess(`OTP sent to ${newEmail}`);
			setEmailOtpOpen(true);
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	const verifyEmailOtp = async () => {
		startLoading("VERIFY_EMAIL_OTP");
		try {
			await api.post(
				"/users/verifyEmailChange",
				{ otp: otp.trim() },
				{ withCredentials: true }
			);
			setUiSuccess("Email updated successfully");
			setEmailOtpOpen(false);
			navigate("/profile");
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- PASSWORD (OLD) ---------------- */
	const changePasswordWithOld = async () => {
		startLoading("CHANGE_PASSWORD_OLD");
		try {
			await api.post(
				"/users/changePassword",
				{ oldPassword, newPassword, cnfNewPassword },
				{ withCredentials: true }
			);
			await api.post("/users/logout", {}, { withCredentials: true });
			navigate("/login");
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- PASSWORD (OTP) ---------------- */
	const sendPasswordOtp = async () => {
		startLoading("SEND_PASSWORD_OTP");
		try {
			await api.post(
				"/users/forgotPassword",
				{ email },
				{ withCredentials: true }
			);
			setUiSuccess(`OTP sent to ${email}`);
			setPasswordOtpOpen(true);
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	const verifyPasswordOtp = async () => {
		startLoading("VERIFY_PASSWORD_OTP");
		try {
			const res = await api.post(
				"/users/verifyForgotOtp",
				{ email, otp },
				{ withCredentials: true }
			);
			setResetToken(res.data.resetToken);
			setUiSuccess("OTP verified");
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	const resetPasswordWithOtp = async () => {
		startLoading("RESET_PASSWORD_OTP");
		try {
			await api.post(
				"/users/resetPassword",
				{ email, resetToken, newPassword, cnfNewPassword },
				{ withCredentials: true }
			);
			await api.post("/users/logout", {}, { withCredentials: true });
			navigate("/login");
		} catch (err) {
			handleError(err);
		} finally {
			stopLoading();
		}
	};

	// Styles
	const inputStyle = {
		"& .MuiOutlinedInput-root": {
			bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
			"& fieldset": {
				borderColor: darkMode ? "rgba(255,255,255,0.1)" : "#e0e0e0",
			},
		},
		"& .MuiInputLabel-root": { color: theme.text },
		"& .MuiInputBase-input": { color: theme.text },
	};

	const cardStyle = {
		borderRadius: 4,
		background: theme.cardBg,
		backdropFilter: "blur(12px)",
		border: `1px solid ${
			darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
		}`,
		boxShadow: "0 8px 32px rgba(0,0,0,0.05)",
		mb: 4,
	};

	return (
		<Box sx={{ minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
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
						{["🛠️", "🔒", "📧", "👤", "⚙️"][i % 5]}
					</Box>
				))}
			</Box>

			<Container maxWidth="sm" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
				{/* ---------------- HEADER ---------------- */}
				<Box sx={{ mb: 6, textAlign: "center" }}>
					<Typography
						variant="h3"
						fontWeight="900"
						sx={{
							textTransform: "uppercase",
							background: darkMode
								? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
								: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
							backgroundClip: "text",
							WebkitBackgroundClip: "text",
							WebkitTextFillColor: "transparent",
							letterSpacing: "2px",
							mb: 1,
						}}
					>
						Update Profile
					</Typography>
				</Box>

				{/* ---------------- PROFILE CARD ---------------- */}
				<Card sx={cardStyle}>
					<CardContent sx={{ p: 4 }}>
						<Box
							display="flex"
							justifyContent="space-between"
							alignItems="center"
							mb={2}
						>
							<Typography variant="h6" fontWeight="bold" color={theme.text}>
								Basic Information
							</Typography>
							<PersonIcon sx={{ color: theme.primary }} />
						</Box>

						{/* Avatar Section */}
						<Box
							display="flex"
							flexDirection="column"
							alignItems="center"
							mb={3}
						>
							<IconButton onClick={openAvatarDialog} sx={{ p: 0 }}>
								<Avatar
									src={profilePicUrl}
									sx={{
										width: 100,
										height: 100,
										border: `4px solid ${theme.bg}`,
										boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
									}}
								/>
							</IconButton>
							<Button
								onClick={openAvatarDialog}
								startIcon={<EditIcon />}
								sx={{ mt: 1, color: theme.primary }}
							>
								Change Avatar
							</Button>
						</Box>

						<TextField
							fullWidth
							label="Full Name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							sx={{ ...inputStyle, mb: 2 }}
						/>
						<TextField
							fullWidth
							label="Phone Number"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
							sx={{ ...inputStyle, mb: 3 }}
						/>
						<Button
							fullWidth
							variant="contained"
							startIcon={<SaveIcon />}
							onClick={updateProfile}
							sx={{ fontWeight: "bold", bgcolor: theme.primary }}
						>
							Save Changes
						</Button>
					</CardContent>
				</Card>

				{/* ---------------- EMAIL CARD ---------------- */}
				<Card sx={cardStyle}>
					<CardContent sx={{ p: 4 }}>
						<Box
							display="flex"
							justifyContent="space-between"
							alignItems="center"
							mb={2}
						>
							<Typography variant="h6" fontWeight="bold" color={theme.text}>
								Change Email
							</Typography>
							<EmailIcon sx={{ color: theme.primary }} />
						</Box>

						<Typography
							variant="body2"
							color={theme.text}
							sx={{ mb: 2, opacity: 0.8 }}
						>
							Current Email: <b>{email}</b>
						</Typography>

						<TextField
							fullWidth
							label="New Email Address"
							value={newEmail}
							onChange={(e) => setNewEmail(e.target.value)}
							sx={{ ...inputStyle, mb: 2 }}
						/>
						<Button
							fullWidth
							variant="outlined"
							onClick={requestEmailChange}
							sx={{ borderColor: theme.text, color: theme.text }}
						>
							Request Change (Send OTP)
						</Button>
					</CardContent>
				</Card>

				{/* ---------------- PASSWORD CARD ---------------- */}
				<Card sx={cardStyle}>
					<CardContent sx={{ p: 4 }}>
						<Box
							display="flex"
							justifyContent="space-between"
							alignItems="center"
							mb={2}
						>
							<Typography variant="h6" fontWeight="bold" color={theme.text}>
								Security Settings
							</Typography>
							<LockIcon sx={{ color: theme.primary }} />
						</Box>

						<RadioGroup
							row
							value={passwordMode}
							onChange={(e) => setPasswordMode(e.target.value)}
							sx={{ mb: 2 }}
						>
							<FormControlLabel
								value="old"
								control={<Radio sx={{ color: theme.primary }} />}
								label={
									<Typography color={theme.text}>Use Old Password</Typography>
								}
							/>
							<FormControlLabel
								value="otp"
								control={<Radio sx={{ color: theme.primary }} />}
								label={<Typography color={theme.text}>Use OTP</Typography>}
							/>
						</RadioGroup>

						{passwordMode === "old" && (
							<>
								<TextField
									fullWidth
									type="password"
									label="Current Password"
									value={oldPassword}
									onChange={(e) => setOldPassword(e.target.value)}
									sx={{ ...inputStyle, mb: 2 }}
								/>
								<TextField
									fullWidth
									type="password"
									label="New Password"
									value={newPassword}
									onChange={(e) => setNewPassword(e.target.value)}
									sx={{ ...inputStyle, mb: 2 }}
								/>
								<TextField
									fullWidth
									type="password"
									label="Confirm New Password"
									value={cnfNewPassword}
									onChange={(e) => setCnfNewPassword(e.target.value)}
									sx={{ ...inputStyle, mb: 3 }}
								/>
								<Button
									fullWidth
									variant="contained"
									color="error"
									onClick={changePasswordWithOld}
									sx={{ fontWeight: "bold" }}
								>
									Update Password
								</Button>
							</>
						)}

						{passwordMode === "otp" && (
							<Button
								fullWidth
								variant="outlined"
								onClick={sendPasswordOtp}
								sx={{ borderColor: theme.text, color: theme.text }}
							>
								Send Reset OTP to Email
							</Button>
						)}
					</CardContent>
				</Card>

				{/* ---------------- DIALOGS ---------------- */}

				{/* EMAIL OTP DIALOG */}
				<Dialog
					open={emailOtpOpen}
					onClose={() => setEmailOtpOpen(false)}
					PaperProps={{
						sx: {
							bgcolor: theme.cardBg,
							backdropFilter: "blur(12px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "transparent"
							}`,
						},
					}}
				>
					<DialogTitle sx={{ color: theme.text }}>Verify New Email</DialogTitle>
					<DialogContent>
						<TextField
							fullWidth
							label="Enter OTP"
							value={otp}
							onChange={(e) => setOtp(e.target.value)}
							margin="dense"
							sx={inputStyle}
						/>
					</DialogContent>
					<DialogActions>
						<Button onClick={resendEmailOtp} sx={{ color: theme.text }}>
							Resend
						</Button>
						<Button
							variant="contained"
							onClick={verifyEmailOtp}
							sx={{ bgcolor: theme.primary }}
						>
							Verify
						</Button>
					</DialogActions>
				</Dialog>

				{/* PASSWORD OTP DIALOG */}
				<Dialog
					open={passwordOtpOpen}
					onClose={() => setPasswordOtpOpen(false)}
					PaperProps={{
						sx: {
							bgcolor: theme.cardBg,
							backdropFilter: "blur(12px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "transparent"
							}`,
						},
					}}
				>
					<DialogTitle sx={{ color: theme.text }}>Reset Password</DialogTitle>
					<DialogContent>
						<TextField
							fullWidth
							label="Enter OTP"
							value={otp}
							onChange={(e) => setOtp(e.target.value)}
							margin="dense"
							sx={inputStyle}
						/>
						{resetToken && (
							<>
								<TextField
									fullWidth
									type="password"
									label="New Password"
									value={newPassword}
									onChange={(e) => setNewPassword(e.target.value)}
									margin="dense"
									sx={inputStyle}
								/>
								<TextField
									fullWidth
									type="password"
									label="Confirm Password"
									value={cnfNewPassword}
									onChange={(e) => setCnfNewPassword(e.target.value)}
									margin="dense"
									sx={inputStyle}
								/>
							</>
						)}
					</DialogContent>
					<DialogActions>
						<Button onClick={resendPasswordOtp} sx={{ color: theme.text }}>
							Resend
						</Button>
						{!resetToken ? (
							<Button
								variant="contained"
								onClick={verifyPasswordOtp}
								sx={{ bgcolor: theme.primary }}
							>
								Verify OTP
							</Button>
						) : (
							<Button
								variant="contained"
								color="error"
								onClick={resetPasswordWithOtp}
							>
								Reset Password
							</Button>
						)}
					</DialogActions>
				</Dialog>

				{/* AVATAR SELECT DIALOG */}
				<Dialog
					open={avatarOpen}
					onClose={() => setAvatarOpen(false)}
					maxWidth="sm"
					fullWidth
					PaperProps={{
						sx: {
							bgcolor: theme.cardBg,
							backdropFilter: "blur(12px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "transparent"
							}`,
						},
					}}
				>
					<DialogTitle
						sx={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
						}}
					>
						<Typography color={theme.text} fontWeight="bold">
							Choose Avatar
						</Typography>
						<IconButton onClick={() => setAvatarOpen(false)}>
							<CloseIcon sx={{ color: theme.text }} />
						</IconButton>
					</DialogTitle>
					<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
						<Grid container spacing={2}>
							{avatars.map((a) => (
								<Grid
									item
									xs={4}
									sm={3}
									key={a._id}
									textAlign="center"
									onClick={() => selectAvatar(a._id, a.pictureUrl)}
									sx={{
										cursor: "pointer",
										"&:hover": { transform: "scale(1.1)", transition: "0.2s" },
									}}
								>
									<Avatar
										src={a.pictureUrl}
										sx={{
											width: 64,
											height: 64,
											mx: "auto",
											mb: 1,
											border: `2px solid ${theme.bg}`,
										}}
									/>
									<Typography variant="caption" color={theme.text}>
										{a.name}
									</Typography>
								</Grid>
							))}
						</Grid>
					</DialogContent>
				</Dialog>

				{/* FEEDBACK */}
				<Snackbar
					open={!!uiError}
					autoHideDuration={4000}
					onClose={() => setUiError("")}
				>
					<Alert severity="error" sx={{ borderRadius: 2 }}>
						{uiError}
					</Alert>
				</Snackbar>

				<Snackbar
					open={!!uiSuccess}
					autoHideDuration={3000}
					onClose={() => setUiSuccess("")}
				>
					<Alert severity="success" sx={{ borderRadius: 2 }}>
						{uiSuccess}
					</Alert>
				</Snackbar>
			</Container>
		</Box>
	);
}
