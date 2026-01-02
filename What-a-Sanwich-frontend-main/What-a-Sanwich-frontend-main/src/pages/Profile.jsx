import api from "../api/api.jsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	Avatar,
	Button,
	Typography,
	Divider,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	Snackbar,
	Alert,
	Container,
	Card,
	CardContent,
	Grid,
	Chip,
	IconButton,
	Paper,
} from "@mui/material";

import {
	Edit as EditIcon,
	Verified as VerifiedIcon,
	GppBad as UnverifiedIcon,
	ReceiptLong as OrderIcon,
	Email as EmailIcon,
	Phone as PhoneIcon,
	CalendarToday as DateIcon,
	Close as CloseIcon,
	Send as SendIcon,
} from "@mui/icons-material";

import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

export default function Profile() {
	const [user, setUser] = useState(null);
	const [latestOrder, setLatestOrder] = useState(null);
	const [orders, setOrders] = useState([]);

	const [verifyOpen, setVerifyOpen] = useState(false);
	const [ordersOpen, setOrdersOpen] = useState(false);

	const [otp, setOtp] = useState("");
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	const navigate = useNavigate();
	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- INITIAL LOAD ---------------- */
	useEffect(() => {
		const loadProfile = async () => {
			startLoading("LOADING_PROFILE");
			try {
				const userRes = await api.post(
					"/users/fetchUserDetails",
					{},
					{ withCredentials: true }
				);
				setUser(userRes.data.user);

				const orderRes = await api.get("/users/my-order", {
					withCredentials: true,
				});
				setLatestOrder(orderRes.data.order || null);
			} catch (err) {
				console.error(err);
			} finally {
				stopLoading();
			}
		};

		loadProfile();
	}, []);

	/* ---------------- SEND OTP ---------------- */
	const sendVerifyOtp = async () => {
		startLoading("SENDING_OTP");
		try {
			await api.post(
				"/users/resendOtp",
				{ email: user.email },
				{ withCredentials: true }
			);
			setVerifyOpen(true);
			setSuccess(`OTP sent to ${user.email}`);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to send OTP");
		} finally {
			stopLoading();
		}
	};

	/* ---------------- VERIFY OTP ---------------- */
	const verifyEmail = async () => {
		startLoading("VERIFYING_EMAIL");
		try {
			await api.post(
				"/users/verifyEmail",
				{ email: user.email, otp },
				{ withCredentials: true }
			);

			const res = await api.post(
				"/users/fetchUserDetails",
				{},
				{ withCredentials: true }
			);

			setUser(res.data.user);
			setVerifyOpen(false);
			setOtp("");
			setSuccess("Email verified successfully");
		} catch (err) {
			setError(err.response?.data?.message || "OTP verification failed");
		} finally {
			stopLoading();
		}
	};

	/* ---------------- LOAD PAST ORDERS ---------------- */
	const loadOrders = async () => {
		startLoading("LOADING_ORDERS");
		try {
			const res = await api.get("/users/orders", {
				withCredentials: true,
			});
			setOrders(res.data.orders || []);
			setOrdersOpen(true);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to load orders");
		} finally {
			stopLoading();
		}
	};

	if (!user) return null;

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
						{["👤", "🍕", "📱", "📦", "🥗"][i % 5]}
					</Box>
				))}
			</Box>

			<Container maxWidth="md" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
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
						My Profile
					</Typography>
				</Box>

				{/* ---------------- PROFILE MAIN CARD ---------------- */}
				<Card
					sx={{
						borderRadius: 4,
						background: theme.cardBg,
						backdropFilter: "blur(20px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
						}`,
						boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
						mb: 4,
						overflow: "visible",
					}}
				>
					<CardContent sx={{ p: 4, position: "relative" }}>
						{/* Edit Button */}
						<Button
							variant="outlined"
							startIcon={<EditIcon />}
							onClick={() => navigate("/update-user")}
							disabled={loader === "LOADING_PROFILE"}
							sx={{
								position: "absolute",
								top: 20,
								right: 20,
								borderRadius: 3,
								borderColor: theme.text,
								color: theme.text,
								display: { xs: "none", sm: "flex" },
							}}
						>
							Edit
						</Button>

						<Grid container spacing={4} alignItems="center">
							<Grid item>
								<Avatar
									src={user.profilePic?.pictureUrl}
									sx={{
										width: 120,
										height: 120,
										border: `4px solid ${theme.bg}`,
										boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
									}}
								/>
							</Grid>
							<Grid item xs>
								<Typography
									variant="h4"
									fontWeight="bold"
									color={theme.text}
									sx={{ textTransform: "capitalize", mb: 1 }}
								>
									{user.name}
								</Typography>

								<Box display="flex" flexDirection="column" gap={1}>
									<Box
										display="flex"
										alignItems="center"
										gap={1}
										color={theme.text}
										sx={{ opacity: 0.8 }}
									>
										<EmailIcon fontSize="small" />
										<Typography variant="body1">{user.email}</Typography>
									</Box>
									<Box
										display="flex"
										alignItems="center"
										gap={1}
										color={theme.text}
										sx={{ opacity: 0.8 }}
									>
										<PhoneIcon fontSize="small" />
										<Typography variant="body1">
											{user.phone || "Not added"}
										</Typography>
									</Box>
									<Box
										display="flex"
										alignItems="center"
										gap={1}
										color={theme.text}
										sx={{ opacity: 0.6 }}
									>
										<DateIcon fontSize="small" />
										<Typography variant="caption">
											Joined {new Date(user.createdAt).toDateString()}
										</Typography>
									</Box>
								</Box>

								{/* Mobile Edit Button */}
								<Button
									variant="outlined"
									startIcon={<EditIcon />}
									onClick={() => navigate("/update-user")}
									fullWidth
									sx={{
										mt: 3,
										borderRadius: 2,
										display: { xs: "flex", sm: "none" },
									}}
								>
									Edit Profile
								</Button>
							</Grid>
						</Grid>
					</CardContent>
				</Card>

				<Grid container spacing={4}>
					{/* ---------------- EMAIL VERIFICATION ---------------- */}
					<Grid item xs={12} md={6}>
						<Card
							sx={{
								height: "100%",
								borderRadius: 4,
								background: theme.cardBg,
								backdropFilter: "blur(12px)",
								border: `1px solid ${
									darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
								}`,
							}}
						>
							<CardContent sx={{ p: 3 }}>
								<Box display="flex" alignItems="center" gap={1} mb={2}>
									{user.isEmailVerified ? (
										<VerifiedIcon color="success" />
									) : (
										<UnverifiedIcon color="error" />
									)}
									<Typography variant="h6" fontWeight="bold" color={theme.text}>
										Email Status
									</Typography>
								</Box>

								<Typography
									variant="body2"
									color={theme.text}
									sx={{ opacity: 0.8, mb: 2 }}
								>
									Status:{" "}
									<b
										style={{
											color: user.isEmailVerified ? "#4caf50" : "#ef5350",
										}}
									>
										{user.isEmailVerified ? "Verified" : "Not Verified"}
									</b>
								</Typography>

								{!user.isEmailVerified && (
									<Button
										variant="contained"
										color="warning"
										onClick={sendVerifyOtp}
										disabled={loader === "SENDING_OTP"}
										startIcon={<SendIcon />}
										sx={{ borderRadius: 2, fontWeight: "bold" }}
									>
										{loader === "SENDING_OTP" ? "Sending..." : "Verify Now"}
									</Button>
								)}
							</CardContent>
						</Card>
					</Grid>

					{/* ---------------- ORDERS ---------------- */}
					<Grid item xs={12} md={6}>
						<Card
							sx={{
								height: "100%",
								borderRadius: 4,
								background: theme.cardBg,
								backdropFilter: "blur(12px)",
								border: `1px solid ${
									darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
								}`,
							}}
						>
							<CardContent sx={{ p: 3 }}>
								<Box display="flex" alignItems="center" gap={1} mb={2}>
									<OrderIcon sx={{ color: theme.primary }} />
									<Typography variant="h6" fontWeight="bold" color={theme.text}>
										Recent Activity
									</Typography>
								</Box>

								{!latestOrder ? (
									<Typography variant="body2" color="text.secondary">
										No orders placed yet.
									</Typography>
								) : (
									<Box mb={2}>
										<Typography
											variant="body2"
											color={theme.text}
											sx={{ mb: 0.5 }}
										>
											Last ordered:{" "}
											<b>{new Date(latestOrder.createdAt).toDateString()}</b>
										</Typography>
										<Typography
											variant="caption"
											color={theme.text}
											sx={{ opacity: 0.7 }}
										>
											Items: {latestOrder.items.length}
										</Typography>
									</Box>
								)}

								<Button
									variant="outlined"
									onClick={loadOrders}
									disabled={loader === "LOADING_ORDERS"}
									startIcon={<OrderIcon />}
									sx={{
										borderRadius: 2,
										borderColor: theme.primary,
										color: theme.primary,
									}}
								>
									{loader === "LOADING_ORDERS" ? "Loading..." : "View History"}
								</Button>
							</CardContent>
						</Card>
					</Grid>
				</Grid>

				{/* ---------------- VERIFY EMAIL DIALOG ---------------- */}
				<Dialog
					open={verifyOpen}
					onClose={() => setVerifyOpen(false)}
					PaperProps={{
						sx: {
							borderRadius: 4,
							bgcolor: theme.cardBg,
							backdropFilter: "blur(20px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
							}`,
						},
					}}
				>
					<DialogTitle sx={{ color: theme.text, fontWeight: "bold" }}>
						Verify Email
					</DialogTitle>
					<DialogContent>
						<TextField
							fullWidth
							label="Enter 6-digit OTP"
							margin="normal"
							value={otp}
							onChange={(e) => setOtp(e.target.value)}
							InputLabelProps={{ style: { color: theme.text } }}
							InputProps={{
								style: { color: theme.text },
								sx: { bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white" },
							}}
						/>
					</DialogContent>
					<DialogActions sx={{ p: 2 }}>
						<Button onClick={sendVerifyOtp} sx={{ color: theme.text }}>
							Resend OTP
						</Button>
						<Button
							variant="contained"
							onClick={verifyEmail}
							disabled={loader === "VERIFYING_EMAIL"}
							sx={{ bgcolor: theme.primary, fontWeight: "bold" }}
						>
							{loader === "VERIFYING_EMAIL" ? "Verifying..." : "Verify"}
						</Button>
					</DialogActions>
				</Dialog>

				{/* ---------------- ORDERS DIALOG ---------------- */}
				<Dialog
					open={ordersOpen}
					onClose={() => setOrdersOpen(false)}
					fullWidth
					maxWidth="md"
					PaperProps={{
						sx: {
							borderRadius: 4,
							bgcolor: theme.cardBg,
							backdropFilter: "blur(20px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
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
						<Typography variant="h6" color={theme.text} fontWeight="bold">
							Past Orders
						</Typography>
						<IconButton onClick={() => setOrdersOpen(false)}>
							<CloseIcon sx={{ color: theme.text }} />
						</IconButton>
					</DialogTitle>

					<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
						{orders.length === 0 && (
							<Typography align="center" color="text.secondary">
								No past orders found.
							</Typography>
						)}

						{orders.map((order) => (
							<Paper
								key={order._id}
								elevation={0}
								sx={{
									mb: 2,
									p: 2,
									bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "#f9f9f9",
									borderRadius: 2,
									border: `1px solid ${theme.categoryBg}`,
								}}
							>
								<Box display="flex" justifyContent="space-between" mb={1}>
									<Typography
										variant="subtitle2"
										fontWeight="bold"
										color={theme.text}
									>
										{new Date(order.createdAt).toDateString()}
									</Typography>
									<Chip
										label={order.status || "Completed"}
										size="small"
										color="success"
										variant="outlined"
									/>
								</Box>

								<Divider sx={{ my: 1, borderColor: theme.categoryBg }} />

								{order.items.map((item, i) => (
									<Box key={i} display="flex" justifyContent="space-between">
										<Typography variant="body2" color={theme.text}>
											• {item.itemId?.name}
										</Typography>
										<Typography
											variant="body2"
											fontWeight="bold"
											color={theme.text}
										>
											× {item.quantity}
										</Typography>
									</Box>
								))}
							</Paper>
						))}
					</DialogContent>
					<DialogActions sx={{ p: 2 }}>
						<Button
							onClick={() => setOrdersOpen(false)}
							variant="contained"
							sx={{ bgcolor: theme.text, color: theme.bg }}
						>
							Close
						</Button>
					</DialogActions>
				</Dialog>

				{/* FEEDBACK */}
				<Snackbar
					open={!!error}
					autoHideDuration={4000}
					onClose={() => setError("")}
				>
					<Alert severity="error" sx={{ borderRadius: 2 }}>
						{error}
					</Alert>
				</Snackbar>

				<Snackbar
					open={!!success}
					autoHideDuration={3000}
					onClose={() => setSuccess("")}
				>
					<Alert severity="success" sx={{ borderRadius: 2 }}>
						{success}
					</Alert>
				</Snackbar>
			</Container>
		</Box>
	);
}
