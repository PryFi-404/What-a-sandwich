import React, { useEffect, useState, useRef } from "react";
import api from "../api/api.jsx";
import { io } from "socket.io-client";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

import {
	Box,
	Typography,
	Container,
	Grid,
	Card,
	CardContent,
	CardActions,
	Button,
	Chip,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Divider,
	IconButton,
	Paper,
	Radio,
	RadioGroup,
	FormControlLabel,
	FormControl,
	FormLabel,
} from "@mui/material";

import {
	Restaurant as OrderIcon,
	TableRestaurant as TableIcon,
	Person as PersonIcon,
	Visibility as ViewIcon,
	CheckCircle as CheckIcon,
	SoupKitchen as CookingIcon,
	Timer as PendingIcon,
	DoneAll as CompletedIcon,
	Close as CloseIcon,
	Payment as PaymentIcon,
	AttachMoney as CashIcon,
	QrCode as UpiIcon,
} from "@mui/icons-material";

function Orders() {
	const [orders, setOrders] = useState([]);

	// Order Detail Modal State
	const [selectedOrder, setSelectedOrder] = useState(null);

	// Payment Dialog State
	const [paymentOpen, setPaymentOpen] = useState(false);
	const [orderToPay, setOrderToPay] = useState(null);
	const [paymentType, setPaymentType] = useState("cash");

	const socketRef = useRef(null);

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	// 1️⃣ STRICT KITCHEN FLOW ONLY (No 'completed' here)
	const getActions = (status) => {
		const transitions = {
			pending: ["accepted", "cancelled"],
			accepted: ["preparing", "cancelled"],
			preparing: ["ready", "cancelled"],
			ready: ["cancelled"], // Completed is NOT a status change, it's a payment action
			completed: [],
			cancelled: [],
		};
		return transitions[status] || [];
	};

	/* ---------------- FETCH ORDERS ---------------- */
	const fetchOrders = async () => {
		startLoading("FETCHING_ORDERS");
		try {
			const res = await api.post("/admin/orders");
			// Only show active kitchen orders
			const activeOrders = res.data.orders.filter(
				(o) => !["completed", "cancelled"].includes(o.status)
			);
			setOrders(activeOrders);
		} catch (err) {
			console.error("Failed to load orders:", err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- KITCHEN STATUS CHANGE ---------------- */
	const handleChangeStatus = async (orderId, newStatus) => {
		startLoading("UPDATING_ORDER_STATUS");
		try {
			// Don't update local state here — socket will push the canonical update.
			await api.post("/admin/changeStatus", {
				orderId,
				status: newStatus,
			});
		} catch (err) {
			console.error("Error updating status", err);
			alert(err.response?.data?.message || "Failed to update status");
		} finally {
			stopLoading();
		}
	};

	/* ---------------- BILLING & COMPLETION FLOW ---------------- */
	const handleInitiatePayment = (order) => {
		setOrderToPay(order);
		setPaymentType("cash"); // Default
		setPaymentOpen(true);
	};

	const handleCloseTable = async () => {
		if (!orderToPay) return;

		// Guard: closeTable expects a tableNumber. If missing, abort.
		if (!orderToPay.tableNumber) {
			alert("This order is not linked to a table. Cannot close table.");
			return;
		}

		startLoading("CLOSING_TABLE");
		try {
			// Call closeTable API (server will complete the order and emit socket)
			await api.post("/admin/closeTable", {
				tableNumber: orderToPay.tableNumber,
				paymentType: paymentType,
			});

			// Close dialogs locally; do NOT mutate orders list — socket will remove it
			setPaymentOpen(false);
			setOrderToPay(null);
			setSelectedOrder(null); // Close detail modal if open
		} catch (err) {
			console.error("Error closing table:", err);
			alert(err.response?.data?.message || "Failed to close table");
		} finally {
			stopLoading();
		}
	};

	/* ---------------- SOCKETS ---------------- */
	useEffect(() => {
		fetchOrders();

		const s = io(import.meta.env.VITE_SOCKET_URL, {
			withCredentials: true,
		});
		socketRef.current = s;

		s.on("connect", () => console.log("Socket connected:", s.id));
		s.emit("join_room", "admin_room");

		s.on("new_order", (order) => {
			setOrders((prev) => [order, ...prev]);
		});

		s.on("order_updated", (updatedOrder) => {
			// If order became completed/cancelled -> remove it
			// otherwise update the existing entry
			setOrders((prev) =>
				["completed", "cancelled"].includes(updatedOrder.status)
					? prev.filter((o) => o._id !== updatedOrder._id)
					: prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
			);
		});

		return () => {
			s.off("new_order");
			s.off("order_updated");
			s.disconnect();
		};
	}, []);

	const openOrderDetails = (order) => setSelectedOrder(order);
	const closeModal = () => setSelectedOrder(null);

	/* ---------------- UI HELPERS ---------------- */
	const getStatusColor = (status) => {
		switch (status) {
			case "pending":
				return "warning";
			case "accepted":
				return "info";
			case "preparing":
				return "secondary";
			case "ready":
				return "success";
			default:
				return "default";
		}
	};

	const getStatusIcon = (status) => {
		switch (status) {
			case "pending":
				return <PendingIcon fontSize="small" />;
			case "accepted":
				return <CheckIcon fontSize="small" />;
			case "preparing":
				return <CookingIcon fontSize="small" />;
			case "ready":
				return <CompletedIcon fontSize="small" />;
			default:
				return <OrderIcon fontSize="small" />;
		}
	};

	return (
		<Box sx={{ minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
			{/* BACKGROUND ANIMATION */}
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

			<Container maxWidth="xl" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
				{/* HEADER */}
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
						Live Order Management
					</Typography>
					<Typography variant="h6" color={theme.text} sx={{ opacity: 0.8 }}>
						Kitchen Operations & Billing
					</Typography>
				</Box>

				{orders.length === 0 ? (
					<Box textAlign="center" mt={5}>
						<Typography variant="h5" color="text.secondary">
							No active orders right now.
						</Typography>
					</Box>
				) : (
					<Grid container spacing={3}>
						{orders.map((order) => (
							<Grid item xs={12} sm={6} md={4} lg={3} key={order._id}>
								<Card
									sx={{
										height: "100%",
										display: "flex",
										flexDirection: "column",
										borderRadius: 4,
										background: theme.cardBg,
										backdropFilter: "blur(12px)",
										border: `1px solid ${
											darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
										}`,
										boxShadow: "0 8px 32px rgba(0,0,0,0.05)",
										transition: "transform 0.2s",
										"&:hover": { transform: "translateY(-5px)" },
									}}
								>
									<CardContent sx={{ flexGrow: 1 }}>
										{/* Ticket Header */}
										<Box
											display="flex"
											justifyContent="space-between"
											alignItems="center"
											mb={2}
										>
											<Chip
												label={`#${order.orderNumber}`}
												color="primary"
												sx={{ fontWeight: "bold", borderRadius: 2 }}
											/>
											<Chip
												icon={getStatusIcon(order.status)}
												label={order.status.toUpperCase()}
												color={getStatusColor(order.status)}
												size="small"
												variant="filled"
												sx={{ fontWeight: "bold" }}
											/>
										</Box>

										<Divider sx={{ my: 1.5, borderColor: theme.categoryBg }} />

										{/* Info Details */}
										<Box display="flex" alignItems="center" gap={1} mb={1}>
											<PersonIcon fontSize="small" color="action" />
											<Typography
												variant="body1"
												fontWeight="bold"
												color={theme.text}
											>
												{order.user?.name ?? "Guest"}
											</Typography>
										</Box>

										<Box display="flex" alignItems="center" gap={1} mb={1}>
											<TableIcon fontSize="small" color="action" />
											<Typography variant="body2" color={theme.text}>
												Table: <b>{order.tableNumber || "-"}</b>
											</Typography>
										</Box>

										<Box
											display="flex"
											justifyContent="space-between"
											mt={2}
											bgcolor={
												darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)"
											}
											p={1}
											borderRadius={2}
										>
											<Typography variant="caption" color={theme.text}>
												Items:{" "}
												<b>
													{order.items.reduce(
														(sum, item) => sum + item.quantity,
														0
													)}
												</b>
											</Typography>
											<Typography variant="caption" color={theme.text}>
												Total: <b>₹{order.totalAmount}</b>
											</Typography>
										</Box>
									</CardContent>

									{/* Actions */}
									<CardActions
										sx={{ flexDirection: "column", gap: 1, p: 2, pt: 0 }}
									>
										<Box display="flex" gap={1} width="100%">
											<Button
												fullWidth
												variant="outlined"
												startIcon={<ViewIcon />}
												onClick={() => openOrderDetails(order)}
												sx={{ borderRadius: 2 }}
											>
												View
											</Button>
										</Box>

										{/* KITCHEN BUTTONS */}
										<Box display="flex" flexWrap="wrap" gap={1} width="100%">
											{getActions(order.status).map((nextStatus) => (
												<Button
													key={nextStatus}
													fullWidth
													variant="contained"
													size="small"
													color={
														nextStatus === "cancelled" ? "error" : "success"
													}
													disabled={loader === "UPDATING_ORDER_STATUS"}
													onClick={() =>
														handleChangeStatus(order._id, nextStatus)
													}
													sx={{ fontWeight: "bold", borderRadius: 2 }}
												>
													{nextStatus.toUpperCase()}
												</Button>
											))}
										</Box>

										{/* 2️⃣ COMPLETE & PAY BUTTON (Only if Ready & Dine-in) */}
										{order.status === "ready" &&
											order.orderType === "dine-in" && (
												<Button
													fullWidth
													variant="contained"
													color="secondary"
													startIcon={<PaymentIcon />}
													onClick={() => handleInitiatePayment(order)}
													sx={{
														fontWeight: "bold",
														borderRadius: 2,
														background:
															"linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)",
														boxShadow: "0 3px 5px 2px rgba(255, 105, 135, .3)",
													}}
												>
													COMPLETE & PAY
												</Button>
											)}
									</CardActions>
								</Card>
							</Grid>
						))}
					</Grid>
				)}

				{/* ---------------- ORDER DETAIL MODAL ---------------- */}
				<Dialog
					open={!!selectedOrder}
					onClose={closeModal}
					fullWidth
					maxWidth="sm"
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
					{selectedOrder && (
						<>
							<DialogTitle
								sx={{
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
								}}
							>
								<Box>
									<Typography variant="h5" fontWeight="bold" color={theme.text}>
										Order #{selectedOrder.orderNumber}
									</Typography>
									<Chip
										label={selectedOrder.status.toUpperCase()}
										color={getStatusColor(selectedOrder.status)}
										size="small"
										sx={{ mt: 0.5, fontWeight: "bold" }}
									/>
								</Box>
								<IconButton onClick={closeModal}>
									<CloseIcon sx={{ color: theme.text }} />
								</IconButton>
							</DialogTitle>

							<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
								<Box display="flex" justifyContent="space-between" mb={2}>
									<Box display="flex" gap={1}>
										<PersonIcon color="action" />
										<Typography color={theme.text}>
											User: <b>{selectedOrder.user?.name ?? "Guest"}</b>
										</Typography>
									</Box>
									<Box display="flex" gap={1}>
										<TableIcon color="action" />
										<Typography color={theme.text}>
											Table: <b>{selectedOrder.tableNumber || "-"}</b>
										</Typography>
									</Box>
								</Box>

								<Typography
									variant="h6"
									fontWeight="bold"
									color={theme.text}
									mb={2}
								>
									Items
								</Typography>

								<Paper
									elevation={0}
									sx={{
										maxHeight: 300,
										overflowY: "auto",
										bgcolor: "transparent",
									}}
								>
									{selectedOrder.items.map((it, i) => (
										<Box
											key={i}
											display="flex"
											justifyContent="space-between"
											alignItems="center"
											p={1.5}
											mb={1}
											borderRadius={2}
											bgcolor={darkMode ? "rgba(255,255,255,0.05)" : "#f9f9f9"}
											border={`1px solid ${theme.categoryBg}`}
										>
											<Box>
												<Typography
													variant="body1"
													fontWeight="bold"
													color={theme.text}
												>
													<span style={{ color: theme.primary }}>
														{it.quantity}x
													</span>{" "}
													{it.itemId.name}
												</Typography>
												<Typography variant="caption" color="text.secondary">
													Size: {it.size}
												</Typography>
											</Box>
											<Typography
												variant="body1"
												fontWeight="bold"
												color={theme.text}
											>
												₹{it.priceAtPurchase}
											</Typography>
										</Box>
									))}
								</Paper>

								<Box
									mt={3}
									display="flex"
									justifyContent="space-between"
									alignItems="center"
								>
									<Typography variant="h6" color={theme.text}>
										Total Amount
									</Typography>
									<Typography variant="h4" fontWeight="900" color="primary">
										₹{selectedOrder.totalAmount}
									</Typography>
								</Box>
							</DialogContent>

							<DialogActions
								sx={{ p: 2, display: "flex", gap: 1, flexWrap: "wrap" }}
							>
								{/* Kitchen Buttons */}
								{getActions(selectedOrder.status).map((nextStatus) => (
									<Button
										key={nextStatus}
										variant="contained"
										color={nextStatus === "cancelled" ? "error" : "success"}
										disabled={loader === "UPDATING_ORDER_STATUS"}
										onClick={() => {
											handleChangeStatus(selectedOrder._id, nextStatus);
											closeModal();
										}}
										sx={{ fontWeight: "bold" }}
									>
										{nextStatus.toUpperCase()}
									</Button>
								))}

								{/* 5️⃣ Complete Button in Modal */}
								{selectedOrder.status === "ready" &&
									selectedOrder.orderType === "dine-in" && (
										<Button
											variant="contained"
											color="secondary"
											startIcon={<PaymentIcon />}
											onClick={() => {
												handleInitiatePayment(selectedOrder);
											}}
											sx={{
												fontWeight: "bold",
												background:
													"linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)",
											}}
										>
											COMPLETE & PAY
										</Button>
									)}

								<Button onClick={closeModal} variant="outlined" color="inherit">
									Close
								</Button>
							</DialogActions>
						</>
					)}
				</Dialog>

				{/* ---------------- 3️⃣ PAYMENT DIALOG ---------------- */}
				<Dialog
					open={paymentOpen}
					onClose={() => setPaymentOpen(false)}
					PaperProps={{
						sx: {
							borderRadius: 4,
							bgcolor: theme.cardBg,
							backdropFilter: "blur(20px)",
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
							}`,
							minWidth: 350,
						},
					}}
				>
					<DialogTitle>
						<Typography variant="h6" fontWeight="bold" color={theme.text}>
							Collect Payment
						</Typography>
						<Typography variant="caption" color="text.secondary">
							Table {orderToPay?.tableNumber} • Order #{orderToPay?.orderNumber}
						</Typography>
					</DialogTitle>
					<DialogContent>
						<Box sx={{ my: 2, textAlign: "center" }}>
							<Typography
								variant="h3"
								fontWeight={800}
								color="primary"
								sx={{ mb: 3 }}
							>
								₹{orderToPay?.totalAmount}
							</Typography>

							<FormControl component="fieldset" fullWidth>
								<FormLabel
									component="legend"
									sx={{ color: theme.text, mb: 2, textAlign: "left" }}
								>
									Select Payment Method:
								</FormLabel>
								<RadioGroup
									value={paymentType}
									onChange={(e) => setPaymentType(e.target.value)}
								>
									<Paper
										sx={{
											mb: 2,
											p: 1,
											bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "#f5f5f5",
											border:
												paymentType === "cash"
													? `2px solid ${theme.primary}`
													: "1px solid transparent",
										}}
									>
										<FormControlLabel
											value="cash"
											control={<Radio />}
											label={
												<Box display="flex" alignItems="center" gap={1}>
													<CashIcon color="success" />{" "}
													<Typography fontWeight="bold" color={theme.text}>
														CASH
													</Typography>
												</Box>
											}
											sx={{ width: "100%", m: 0 }}
										/>
									</Paper>

									<Paper
										sx={{
											p: 1,
											bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "#f5f5f5",
											border:
												paymentType === "upi"
													? `2px solid ${theme.primary}`
													: "1px solid transparent",
										}}
									>
										<FormControlLabel
											value="upi"
											control={<Radio />}
											label={
												<Box display="flex" alignItems="center" gap={1}>
													<UpiIcon color="info" />{" "}
													<Typography fontWeight="bold" color={theme.text}>
														UPI / ONLINE
													</Typography>
												</Box>
											}
											sx={{ width: "100%", m: 0 }}
										/>
									</Paper>
								</RadioGroup>
							</FormControl>
						</Box>
					</DialogContent>
					<DialogActions sx={{ p: 2 }}>
						<Button onClick={() => setPaymentOpen(false)} color="inherit">
							Cancel
						</Button>
						<Button
							variant="contained"
							color="success"
							onClick={handleCloseTable}
							disabled={loader === "CLOSING_TABLE"}
							size="large"
							sx={{ fontWeight: "bold", px: 4 }}
						>
							{loader === "CLOSING_TABLE"
								? "Processing..."
								: "CONFIRM & CLOSE TABLE"}
						</Button>
					</DialogActions>
				</Dialog>
			</Container>
		</Box>
	);
}

export default Orders;
