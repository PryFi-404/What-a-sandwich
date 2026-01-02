import React, { useEffect, useState, useRef } from "react";
import api from "../api/api.jsx";
import { io } from "socket.io-client";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";
import {
	Box,
	Container,
	Typography,
	Grid,
	Card,
	CardContent,
	Button,
	Chip,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	IconButton,
	Divider,
	Badge,
	Alert,
	Collapse,
} from "@mui/material";
import {
	Visibility as ViewIcon,
	AccessTime as TimeIcon,
	SoupKitchen as CookingIcon,
	CheckCircle as ReadyIcon,
	Close as CloseIcon,
	TableRestaurant as TableIcon,
	VolumeUp as SoundIcon,
	NotificationsActive as AlertIcon,
} from "@mui/icons-material";

// 🔊 LOUD CLOCK RING SOUND
const BELL_SOUND_URL =
	"https://actions.google.com/sounds/v1/alarms/mechanical_clock_ring.ogg";

function ChefPage() {
	const [orders, setOrders] = useState([]);
	const [selectedOrder, setSelectedOrder] = useState(null);
	const [updatedOrderIds, setUpdatedOrderIds] = useState(new Set()); // Tracks active notifications
	const [soundBlocked, setSoundBlocked] = useState(false);

	const socketRef = useRef(null);
	// Audio ref
	const audioRef = useRef(
		typeof Audio !== "undefined" ? new Audio(BELL_SOUND_URL) : null
	);
	const soundTimeoutRef = useRef(null);

	const { startLoading, stopLoading } = useLoader();
	const { darkMode, theme } = useThemeContext();

	/* ---------------- SOUND HANDLER (LOOP 5 SECONDS) ---------------- */
	const playSound = async () => {
		try {
			if (!audioRef.current) return;
			// Reset current sound
			if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);
			audioRef.current.pause();
			audioRef.current.currentTime = 0;
			audioRef.current.loop = true; // Loop the ring

			// Attempt to play
			await audioRef.current.play();
			setSoundBlocked(false);

			// 🛑 STOP AFTER EXACTLY 5 SECONDS
			soundTimeoutRef.current = setTimeout(() => {
				audioRef.current.pause();
				audioRef.current.currentTime = 0;
				audioRef.current.loop = false;
			}, 5000);
		} catch (err) {
			console.warn("Audio blocked (User interaction required):", err);
			setSoundBlocked(true); // Show "Enable Sound" button
		}
	};

	const enableAudio = () => {
		playSound();
		setSoundBlocked(false);
	};

	/* ---------------- FETCH ORDERS ---------------- */
	const fetchOrders = async () => {
		startLoading("FETCHING_CHEF_ORDERS");
		try {
			const res = await api.post("/admin/orders");
			// Chef cares about accepted + preparing only
			const activeOrders = res.data.orders.filter((o) =>
				["accepted", "preparing"].includes(o.status)
			);
			setOrders(activeOrders);
		} catch (err) {
			console.error("Failed to load orders:", err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- CHANGE STATUS ---------------- */
	const handleChangeStatus = async (orderId, newStatus) => {
		startLoading("UPDATING_ORDER_STATUS");
		try {
			const res = await api.post("/admin/changeStatus", {
				orderId,
				status: newStatus,
			});

			setOrders((prev) =>
				prev
					.map((o) => (o._id === orderId ? res.data.order : o))
					.filter((o) => ["accepted", "preparing"].includes(o.status))
			);

			// Clear notification when Chef acts on it
			setUpdatedOrderIds((prev) => {
				const next = new Set(prev);
				next.delete(orderId);
				return next;
			});
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	const getActions = (status) => {
		const rules = { accepted: ["preparing"], preparing: ["ready"] };
		return rules[status] || [];
	};

	/* ---------------- OPEN DETAILS (REMOVE FOCUS BEFORE OPEN) ---------------- */
	const openOrderDetails = (order, e) => {
		// Blur whatever triggered the modal so aria-hidden warnings don't happen
		try {
			if (typeof document !== "undefined") document.activeElement?.blur();
		} catch (err) {
			/* ignore */
		}

		setSelectedOrder(order);

		// Remove the update dot because this is being viewed
		setUpdatedOrderIds((prev) => {
			const next = new Set(prev);
			next.delete(order._id);
			return next;
		});
	};

	const closeModal = () => setSelectedOrder(null);

	/* ---------------- SOCKET LOGIC ---------------- */
	useEffect(() => {
		fetchOrders();

		const socket = io(import.meta.env.VITE_SOCKET_URL, {
			withCredentials: true,
			reconnection: true,
		});

		socketRef.current = socket;

		socket.on("new_order", (order) => {
			if (!["accepted", "preparing"].includes(order.status)) return;
			playSound();
			setOrders((prev) =>
				prev.some((o) => o._id === order._id) ? prev : [order, ...prev]
			);
			setUpdatedOrderIds((p) => new Set(p).add(order._id));
		});

		socket.on("order_updated", (order) => {
			playSound();

			setOrders((prev) => {
				const valid = ["accepted", "preparing"].includes(order.status);
				const exists = prev.some((o) => o._id === order._id);

				if (!valid) return prev.filter((o) => o._id !== order._id);
				if (exists) return prev.map((o) => (o._id === order._id ? order : o));

				return [order, ...prev];
			});

			setUpdatedOrderIds((p) => new Set(p).add(order._id));
		});

		return () => {
			socket.disconnect();
			if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);
			audioRef.current.pause();
		};
	}, []);

	const getStatusColor = (status) => {
		if (status === "accepted") return "info";
		if (status === "preparing") return "warning";
		return "default";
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

			<Box
				sx={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
			>
				{[...Array(15)].map((_, i) => (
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
						{["👨‍🍳", "🥘", "🔥", "🔪", "🍅", "🥦"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="xl" sx={{ pt: { xs: 4, md: 6 }, pb: 10 }}>
				{/* ---------------- MOBILE AUDIO PERMISSION ALERT ---------------- */}
				<Collapse in={soundBlocked}>
					<Alert
						severity="error"
						action={
							<Button
								color="inherit"
								size="small"
								onClick={enableAudio}
								startIcon={<SoundIcon />}
							>
								ENABLE SOUND
							</Button>
						}
						sx={{ mb: 2, borderRadius: 2, fontWeight: "bold" }}
					>
						⚠️ Sound blocked! Tap "Enable" to hear kitchen bells.
					</Alert>
				</Collapse>

				{/* ---------------- HEADER ---------------- */}
				<Box sx={{ mb: 5, textAlign: "center" }}>
					<Typography
						variant="h3"
						sx={{
							fontWeight: 900,
							textTransform: "uppercase",
							background: darkMode
								? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
								: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
							backgroundClip: "text",
							WebkitBackgroundClip: "text",
							WebkitTextFillColor: "transparent",
							mb: 1,
							letterSpacing: "2px",
						}}
					>
						Live Kitchen Station
					</Typography>
					<Typography color={theme.text} fontWeight={600} sx={{ opacity: 0.8 }}>
						{orders.length} Active Orders Need Attention
					</Typography>
				</Box>

				{/* ---------------- ORDERS GRID ---------------- */}
				{orders.length === 0 ? (
					<Box sx={{ textAlign: "center", mt: 10, opacity: 0.6 }}>
						<Typography fontSize="5rem">✅</Typography>
						<Typography variant="h5" color={theme.text} fontWeight={700}>
							All Caught Up!
						</Typography>
						<Typography color={theme.text}>
							No active orders at the moment.
						</Typography>
					</Box>
				) : (
					<Grid container spacing={3}>
						{orders.map((order, index) => (
							<Grid item xs={12} sm={6} md={4} lg={3} key={order._id}>
								{/* 🔴 RED NOTIFICATION DOT ON CARD */}
								<Badge
									color="error"
									variant="dot"
									invisible={!updatedOrderIds.has(order._id)}
									sx={{
										width: "100%",
										"& .MuiBadge-badge": {
											right: 15,
											top: 15,
											width: 14,
											height: 14,
											borderRadius: "50%",
											boxShadow: "0 0 10px red",
											zIndex: 99,
										},
									}}
								>
									<Card
										sx={{
											width: "100%",
											height: "100%",
											display: "flex",
											flexDirection: "column",
											background: theme.cardBg,
											backdropFilter: "blur(12px)",
											borderRadius: 4,
											border: `1px solid ${
												order.status === "preparing"
													? "#ff9800"
													: darkMode
													? "rgba(255,255,255,0.1)"
													: "rgba(0,0,0,0.1)"
											}`,
											boxShadow:
												order.status === "preparing"
													? `0 8px 30px rgba(255, 152, 0, 0.3)`
													: `0 4px 20px ${
															darkMode ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0.1)"
													  }`,
											transition: "all 0.3s ease",
											animation: `popIn 0.5s ease-out ${index * 0.1}s both`,
											"@keyframes popIn": {
												"0%": { opacity: 0, transform: "scale(0.9)" },
												"100%": { opacity: 1, transform: "scale(1)" },
											},
										}}
									>
										<CardContent sx={{ flexGrow: 1, p: 2.5 }}>
											{/* Card Header */}
											<Box
												sx={{
													display: "flex",
													justifyContent: "space-between",
													mb: 2,
												}}
											>
												<Chip
													label={`#${order.orderNumber}`}
													sx={{
														fontWeight: 900,
														borderRadius: "8px",
														bgcolor: theme.primary,
														color: "#fff",
													}}
												/>
												<Chip
													icon={
														order.status === "accepted" ? (
															<TimeIcon sx={{ fontSize: "16px !important" }} />
														) : (
															<CookingIcon
																sx={{ fontSize: "16px !important" }}
															/>
														)
													}
													label={order.status.toUpperCase()}
													color={getStatusColor(order.status)}
													size="small"
													sx={{ fontWeight: 700 }}
												/>
											</Box>

											<Box
												sx={{
													display: "flex",
													alignItems: "center",
													gap: 1,
													mb: 2,
												}}
											>
												<TableIcon sx={{ color: theme.text, opacity: 0.7 }} />
												<Typography
													variant="h6"
													fontWeight={800}
													color={theme.text}
												>
													Table {order.tableNumber || "Takeaway"}
												</Typography>
											</Box>

											<Divider
												sx={{ my: 1.5, borderColor: theme.categoryBg }}
											/>

											{/* Items Summary */}
											<Box sx={{ mb: 2 }}>
												<Typography
													variant="body2"
													color={theme.text}
													sx={{ opacity: 0.8 }}
												>
													Items:{" "}
													<strong>
														{order.items.reduce((a, b) => a + b.quantity, 0)}
													</strong>
												</Typography>
												<Typography
													variant="body2"
													color={theme.text}
													sx={{ opacity: 0.6, fontSize: "0.85rem" }}
												>
													{order.user?.name ?? "Guest"}
												</Typography>
											</Box>

											{/* Actions */}
											<Box sx={{ display: "flex", gap: 1, mt: "auto" }}>
												<Button
													variant="outlined"
													fullWidth
													onClick={(e) => openOrderDetails(order, e)}
													startIcon={<ViewIcon />}
													sx={{
														borderColor: theme.text,
														color: theme.text,
														"&:hover": {
															borderColor: theme.primary,
															color: theme.primary,
														},
													}}
												>
													View
												</Button>

												{getActions(order.status).map((nextStatus) => (
													<Button
														key={nextStatus}
														variant="contained"
														fullWidth
														color={
															nextStatus === "preparing" ? "warning" : "success"
														}
														onClick={() =>
															handleChangeStatus(order._id, nextStatus)
														}
														startIcon={
															nextStatus === "preparing" ? (
																<CookingIcon />
															) : (
																<ReadyIcon />
															)
														}
														sx={{ fontWeight: 700 }}
													>
														{nextStatus === "preparing" ? "Cook" : "Ready"}
													</Button>
												))}
											</Box>
										</CardContent>
									</Card>
								</Badge>
							</Grid>
						))}
					</Grid>
				)}
			</Container>

			{/* ---------------- DETAILS MODAL ---------------- */}
			<Dialog
				open={!!selectedOrder}
				onClose={closeModal}
				maxWidth="sm"
				fullWidth
				PaperProps={{
					sx: {
						borderRadius: 4,
						background: darkMode
							? "rgba(20, 20, 20, 0.95)"
							: "rgba(255, 255, 255, 0.95)",
						backdropFilter: "blur(20px)",
						border: `1px solid ${theme.primary}`,
						boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
					},
				}}
			>
				{selectedOrder && (
					<>
						<DialogTitle
							sx={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								pb: 1,
							}}
						>
							<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
								<Box>
									<Typography variant="h5" fontWeight={900} color={theme.text}>
										Order #{selectedOrder.orderNumber}
									</Typography>
									<Typography
										variant="caption"
										color={theme.text}
										sx={{
											opacity: 0.7,
											textTransform: "uppercase",
											letterSpacing: 1,
										}}
									>
										{selectedOrder.status}
									</Typography>
								</Box>

								{/* 🔴 RED DOT INSIDE THE TICKET (MODAL) */}
								{updatedOrderIds.has(selectedOrder._id) && (
									<Chip
										icon={
											<AlertIcon
												sx={{
													fontSize: "16px !important",
													color: "#fff !important",
												}}
											/>
										}
										label="NEW UPDATE"
										color="error"
										size="small"
										sx={{ fontWeight: "bold", boxShadow: "0 0 10px red" }}
									/>
								)}
							</Box>

							<IconButton onClick={closeModal} sx={{ color: theme.text }}>
								<CloseIcon />
							</IconButton>
						</DialogTitle>

						<Divider sx={{ borderColor: theme.categoryBg }} />

						<DialogContent>
							<Box
								sx={{
									display: "flex",
									justifyContent: "space-between",
									mb: 3,
									p: 2,
									bgcolor: darkMode
										? "rgba(255,255,255,0.05)"
										: "rgba(0,0,0,0.05)",
									borderRadius: 2,
								}}
							>
								<Box>
									<Typography
										variant="overline"
										sx={{ opacity: 0.6 }}
										color={theme.text}
									>
										Customer
									</Typography>
									<Typography fontWeight={700} color={theme.text}>
										{selectedOrder.user?.name ?? "Guest"}
									</Typography>
								</Box>
								<Box sx={{ textAlign: "right" }}>
									<Typography
										variant="overline"
										sx={{ opacity: 0.6 }}
										color={theme.text}
									>
										Location
									</Typography>
									<Typography fontWeight={700} color={theme.text}>
										Table {selectedOrder.tableNumber || "-"}
									</Typography>
								</Box>
							</Box>

							<Typography
								variant="h6"
								fontWeight={800}
								color={theme.text}
								mb={2}
							>
								Kitchen Ticket
							</Typography>

							<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
								{selectedOrder.items.map((it, i) => (
									<Box
										key={i}
										sx={{
											p: 2,
											border: `2px dashed ${theme.categoryBg}`,
											borderRadius: 2,
											background: darkMode
												? "rgba(0,0,0,0.2)"
												: "rgba(0,0,0,0.02)",
										}}
									>
										{/* 🔴 MULTIPLICATION SYMBOL (×) */}
										<Typography
											variant="h5"
											fontWeight={900}
											color={theme.text}
											sx={{ mb: 0.5, letterSpacing: "0.5px" }}
										>
											<span style={{ color: theme.primary, fontSize: "1.4em" }}>
												{it.quantity} ×{" "}
											</span>
											{it.itemId?.name ?? it.itemId ?? "Item"}
										</Typography>

										<Typography
											variant="body1"
											color={theme.text}
											fontWeight={600}
											sx={{ opacity: 0.8, pl: 0.5 }}
										>
											Size: {it.size}
										</Typography>
									</Box>
								))}
							</Box>
						</DialogContent>

						<DialogActions sx={{ p: 3, pt: 0 }}>
							<Button
								onClick={closeModal}
								autoFocus
								sx={{ color: theme.text, fontWeight: 600 }}
							>
								Close
							</Button>

							{getActions(selectedOrder.status).map((nextStatus) => (
								<Button
									key={nextStatus}
									variant="contained"
									size="large"
									color={nextStatus === "preparing" ? "warning" : "success"}
									onClick={() => {
										handleChangeStatus(selectedOrder._id, nextStatus);
										closeModal();
									}}
									startIcon={
										nextStatus === "preparing" ? <CookingIcon /> : <ReadyIcon />
									}
									sx={{ fontWeight: 800, px: 4, borderRadius: "30px" }}
								>
									{nextStatus === "preparing" ? "Start Cooking" : "Mark Ready"}
								</Button>
							))}
						</DialogActions>
					</>
				)}
			</Dialog>
		</Box>
	);
}

export default ChefPage;
