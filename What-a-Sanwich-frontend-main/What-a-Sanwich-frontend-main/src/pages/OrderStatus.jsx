import React, { useEffect, useState, useRef } from "react";
import api from "../api/api.jsx";
import { io } from "socket.io-client";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";
import {
	Box,
	Container,
	Typography,
	Card,
	CardContent,
	Grid,
	Divider,
	Button,
	Avatar,
	Chip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

// 🔴 RESTORED STANDARD EMOJIS (Classy & Recognizable)
const STEPS_CONFIG = [
	{ key: "pending", label: "Pending", emoji: "⏳" },
	{ key: "accepted", label: "Accepted", emoji: "👍" },
	{ key: "preparing", label: "Cooking", emoji: "🍳" },
	{ key: "ready", label: "Ready", emoji: "🛍️" },
	{ key: "completed", label: "Done", emoji: "✅" },
];

function OrderStatus() {
	const [order, setOrder] = useState(null);
	const socketRef = useRef(null);
	const navigate = useNavigate();

	const { startLoading, stopLoading } = useLoader();
	const { darkMode, theme } = useThemeContext();

	const stepKeys = STEPS_CONFIG.map((s) => s.key);

	/* ---------------- FETCH ACTIVE ORDER ---------------- */
	const fetchOrder = async () => {
		startLoading("FETCHING_ORDER_STATUS");
		try {
			const res = await api.get("/users/my-order");
			if (res.data.order) {
				setOrder(res.data.order);
			} else {
				setOrder(null);
			}
		} catch (err) {
			console.error("MY ORDER FETCH ERROR:", err);
			setOrder(null);
		} finally {
			stopLoading();
		}
	};

	useEffect(() => {
		fetchOrder();
	}, []);

	useEffect(() => {
		if (!order?.user?._id || !socketRef.current) return;

		socketRef.current.emit("join_room", `user_${order.user._id}`);
	}, [order?.user?._id]);

	useEffect(() => {
		const token = localStorage.getItem("token");
		if (!token) return;

		const s = io(import.meta.env.VITE_SOCKET_URL, {
			withCredentials: true,
			auth: { token },
		});

		socketRef.current = s;

		s.on("connect", () => {
			console.log("✅ USER SOCKET CONNECTED:", s.id);
		});

		s.on("order_updated", (updatedOrder) => {
			console.log("📩 ORDER_UPDATED:", updatedOrder.status);
			setOrder(updatedOrder);
		});

		return () => {
			console.log("🧹 USER SOCKET DISCONNECTED");
			s.disconnect();
		};
	}, []);

	const currentStepIndex = order ? stepKeys.indexOf(order.status) : 0;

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

			{/* 🔴 INCREASED FLOATING ELEMENTS (Quantity: 30) */}
			<Box
				sx={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
			>
				{[...Array(30)].map((_, i) => (
					<Box
						key={`floater-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "20px", md: "40px" },
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `float ${10 + Math.random() * 15}s linear infinite`,
							// Opacity matched to Menu Page
							opacity: darkMode ? 0.15 : 0.1,
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{/* Added more variety to the background icons */}
						{["🍔", "🍕", "🍟", "🌭", "🍿", "🥤", "🍩", "🍗"][i % 8]}
					</Box>
				))}
			</Box>

			<Container maxWidth="md" sx={{ pt: { xs: 10, md: 12 }, pb: 15 }}>
				{/* ---------------- NO ORDER STATE ---------------- */}
				{!order ? (
					<Card
						sx={{
							textAlign: "center",
							p: 5,
							background: theme.cardBg,
							backdropFilter: "blur(10px)",
							borderRadius: 4,
							border: `1px dashed ${theme.primary}`,
							boxShadow: `0 8px 32px ${
								darkMode ? "rgba(255,107,53,0.2)" : "rgba(213,35,0,0.1)"
							}`,
						}}
					>
						<Typography fontSize="5rem" sx={{ animation: "pulse 2s infinite" }}>
							🍽️
						</Typography>
						<Typography variant="h4" fontWeight={800} color={theme.text} mb={2}>
							No Active Orders
						</Typography>
						<Typography color={theme.text} sx={{ opacity: 0.7, mb: 4 }}>
							Looks like you haven't ordered anything yet. Hungry?
						</Typography>
						<Button
							variant="contained"
							size="large"
							onClick={() => navigate("/menu")}
							sx={{
								background: theme.primary,
								fontWeight: 800,
								borderRadius: "30px",
								px: 4,
								py: 1.5,
								boxShadow: `0 8px 20px ${
									darkMode ? "rgba(255,107,53,0.3)" : "rgba(213,35,0,0.3)"
								}`,
							}}
						>
							Browse Menu
						</Button>
					</Card>
				) : (
					/* ---------------- ACTIVE ORDER STATE ---------------- */
					<Box>
						<Typography
							variant="h3"
							sx={{
								textAlign: "center",
								fontWeight: 900,
								mb: 4,
								background: darkMode
									? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
									: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
								backgroundClip: "text",
								WebkitBackgroundClip: "text",
								WebkitTextFillColor: "transparent",
								textTransform: "uppercase",
								letterSpacing: "2px",
								filter: darkMode
									? "drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
									: "none",
							}}
						>
							Order Tracking
						</Typography>

						{/* 🔴 CLASSY EMOJI ORBS STEPPER */}
						<Card
							sx={{
								mb: 4,
								background: theme.cardBg,
								backdropFilter: "blur(15px)",
								borderRadius: 4,
								border: `1px solid ${
									darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"
								}`,
								boxShadow: `0 8px 32px ${
									darkMode ? "rgba(255,107,53,0.2)" : "rgba(213,35,0,0.15)"
								}`,
							}}
						>
							<CardContent sx={{ p: { xs: 2, md: 4 } }}>
								<Box
									sx={{
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										position: "relative",
									}}
								>
									{/* Progress Line Background */}
									<Box
										sx={{
											position: "absolute",
											top: "25px",
											left: 0,
											right: 0,
											height: "3px",
											background: darkMode
												? "rgba(255,255,255,0.1)"
												: "#e0e0e0",
											zIndex: 0,
										}}
									/>

									{/* Active Progress Line */}
									<Box
										sx={{
											position: "absolute",
											top: "25px",
											left: 0,
											height: "3px",
											background: theme.primary,
											zIndex: 0,
											width: `${
												(currentStepIndex / (STEPS_CONFIG.length - 1)) * 100
											}%`,
											transition: "width 0.5s ease-in-out",
										}}
									/>

									{STEPS_CONFIG.map((step, index) => {
										const isActive = index === currentStepIndex;
										const isCompleted = index < currentStepIndex;

										return (
											<Box
												key={step.key}
												sx={{
													position: "relative",
													zIndex: 1,
													display: "flex",
													flexDirection: "column",
													alignItems: "center",
												}}
											>
												{/* THE ORB */}
												<Box
													sx={{
														width: { xs: 45, md: 55 },
														height: { xs: 45, md: 55 },
														borderRadius: "50%",
														display: "flex",
														alignItems: "center",
														justifyContent: "center",
														fontSize: { xs: "1.2rem", md: "1.6rem" },
														// Dynamic Backgrounds for Classy Feel
														background: isActive
															? darkMode
																? "linear-gradient(135deg, #ff6b35 0%, #f77f00 100%)"
																: "linear-gradient(135deg, #d62300 0%, #f5a623 100%)"
															: isCompleted
															? "linear-gradient(135deg, #43a047 0%, #66bb6a 100%)" // Classy Green
															: darkMode
															? "rgba(255,255,255,0.05)"
															: "#f5f5f5", // Subtle Glass
														color: "#fff",
														// Glow Effect for Active
														boxShadow: isActive
															? `0 0 20px ${theme.primary}80`
															: isCompleted
															? "0 0 10px rgba(67, 160, 71, 0.4)"
															: "none",
														border:
															isActive || isCompleted
																? "2px solid rgba(255,255,255,0.2)"
																: `1px solid ${
																		darkMode ? "rgba(255,255,255,0.1)" : "#ddd"
																  }`,
														transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
														transform: isActive ? "scale(1.25)" : "scale(1)",
													}}
												>
													{step.emoji}
												</Box>

												{/* LABEL */}
												<Typography
													sx={{
														mt: 1.5,
														fontSize: { xs: "0.65rem", md: "0.8rem" },
														fontWeight: isActive ? 800 : 600,
														color: isActive ? theme.primary : theme.text,
														opacity: isActive || isCompleted ? 1 : 0.5,
														textTransform: "uppercase",
														letterSpacing: "0.5px",
														textShadow: isActive
															? `0 2px 10px ${theme.primary}40`
															: "none",
													}}
												>
													{step.label}
												</Typography>
											</Box>
										);
									})}
								</Box>
							</CardContent>
						</Card>

						{/* ORDER DETAILS CARD */}
						<Card
							sx={{
								background: theme.cardBg,
								backdropFilter: "blur(10px)",
								borderRadius: 4,
								border: `1px solid ${
									darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"
								}`,
								boxShadow: `0 4px 20px ${
									darkMode ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0.1)"
								}`,
							}}
						>
							<CardContent sx={{ p: { xs: 3, md: 4 } }}>
								{/* Header Info */}
								<Box
									sx={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "flex-start",
										mb: 3,
									}}
								>
									<Box>
										<Typography
											variant="overline"
											color={theme.text}
											sx={{ opacity: 0.7, letterSpacing: 1 }}
										>
											Order ID
										</Typography>
										<Typography
											variant="h5"
											fontWeight={800}
											color={theme.text}
										>
											#{order.orderNumber}
										</Typography>
									</Box>
									<Chip
										label={order.status.toUpperCase()}
										sx={{
											fontWeight: 800,
											borderRadius: "8px",
											bgcolor:
												order.status === "completed" ? "#4caf50" : "#ff9800",
											color: "#fff",
										}}
									/>
								</Box>

								<Divider sx={{ my: 2, borderColor: theme.categoryBg }} />

								{/* Items List */}
								<Typography
									variant="h6"
									fontWeight={700}
									color={theme.text}
									mb={2}
								>
									Items Ordered
								</Typography>

								<Grid container spacing={2}>
									{order.items.map((it, i) => (
										<Grid item xs={12} sm={6} key={i}>
											<Box
												sx={{
													display: "flex",
													alignItems: "center",
													p: 1.5,
													borderRadius: 3,
													bgcolor: darkMode
														? "rgba(255,255,255,0.05)"
														: "rgba(0,0,0,0.03)",
												}}
											>
												<Avatar
													sx={{
														bgcolor: theme.primary,
														width: 30,
														height: 30,
														fontSize: "0.9rem",
														fontWeight: "bold",
														mr: 2,
														color: "#fff",
													}}
												>
													{it.quantity}
												</Avatar>
												<Box>
													<Typography fontWeight={700} color={theme.text}>
														{it.itemId?.name || "Unknown Item"}
													</Typography>
													<Typography
														variant="caption"
														color={theme.text}
														sx={{ opacity: 0.7 }}
													>
														Size: {it.size}
													</Typography>
												</Box>
											</Box>
										</Grid>
									))}
								</Grid>

								<Divider sx={{ my: 3, borderColor: theme.categoryBg }} />

								{/* Total Amount */}
								<Box
									sx={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
									}}
								>
									<Typography
										variant="h6"
										color={theme.text}
										sx={{ opacity: 0.8 }}
									>
										Total Amount
									</Typography>
									<Typography
										variant="h4"
										fontWeight={900}
										sx={{ color: theme.primary }}
									>
										₹{order.totalAmount}
									</Typography>
								</Box>
							</CardContent>
						</Card>
					</Box>
				)}
			</Container>
		</Box>
	);
}

export default OrderStatus;
