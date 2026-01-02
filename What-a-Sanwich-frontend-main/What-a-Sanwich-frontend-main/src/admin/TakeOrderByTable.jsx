import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { handleFetchOneTable } from "../api/Table.jsx";
import AdminMenuSelector from "./AdminMenuSelector.jsx";
import api from "../api/api.jsx";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
} from "@mui/material";
import {
	Button,
	Typography,
	Box,
	Container,
	Paper,
	Divider,
	Grid,
	Avatar,
	Chip,
} from "@mui/material";
import { io } from "socket.io-client";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

// Icons
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PersonIcon from "@mui/icons-material/Person";

function TakeOrderByTable() {
	const navigate = useNavigate();
	const { table } = useParams();
	const { darkMode, theme } = useThemeContext();
	const [showCloseDialog, setShowCloseDialog] = useState(false);
	const [paymentType, setPaymentType] = useState("");
	const [showCancelDialog, setShowCancelDialog] = useState(false);

	const [tableDetails, setTableDetails] = useState();
	const [selectedOrder, setSelectedOrder] = useState(null);
	const [fetchItem, setFetchItem] = useState(null);
	const [isActive, setIsActive] = useState(false);
	const [showMenuSelector, setShowMenuSelector] = useState(false);
	// eslint-disable-next-line
	const [orders, setOrders] = useState([]); // Kept for socket logic

	const socketRef = useRef(null);
	const { startLoading, stopLoading, loader } = useLoader();

	// --- THEME COLORS ---
	const textColor = darkMode ? "#fff" : "rgba(81, 35, 20, 1)";
	const cardBg = darkMode
		? "rgba(30, 30, 30, 0.6)"
		: "rgba(255, 255, 255, 0.8)";

	/* ---------------- FETCH TABLE ---------------- */
	const fetchtable = async () => {
		startLoading("FETCHING_TABLE");
		try {
			let res = await handleFetchOneTable(table);
			setTableDetails(res.tables);

			if (res.tables.currentOrder) {
				const orderRes = await api.post("/admin/getOneOrders", {
					orderId: res.tables.currentOrder,
				});

				setSelectedOrder(orderRes.data.orders);
				setFetchItem(orderRes.data.orders.items);
				setIsActive(true);
			} else {
				setIsActive(false);
				setSelectedOrder(null);
				setFetchItem(null);
			}
		} catch (error) {
			console.log(error);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- CLOSE TABLE ---------------- */
	// const closeTable = async () => {
	// 	if (
	// 		!window.confirm(
	// 			"Are you sure you want to close this table? Payment should be collected."
	// 		)
	// 	)
	// 		return;

	// 	startLoading("CLOSING_TABLE");
	// 	try {
	// 		await api.post("/admin/closeTable", {
	// 			tableNumber: Number(table),
	// 			paymentType: "cash",
	// 		});

	// 		navigate("/admin/table");
	// 		setSelectedOrder(null);
	// 		setFetchItem(null);
	// 	} catch (error) {
	// 		console.log(error);
	// 	} finally {
	// 		stopLoading();
	// 	}
	// };

	/* ---------------- ADD ITEMS ---------------- */
	const handleAddItems = async (items) => {
		startLoading("ADDING_ITEMS");
		try {
			if (tableDetails?.currentOrder) {
				await api.post("/admin/addItemToOrder", {
					orderId: tableDetails.currentOrder,
					items,
				});
			} else {
				await api.post("/admin/dineInOrder", {
					tableNumber: table,
					currentOrder: { items },
				});
			}

			setShowMenuSelector(false);
			await fetchtable();
		} catch (err) {
			console.log(err);
		} finally {
			stopLoading();
		}
	};

	const handleCloseMenu = () => {
		if (isActive) {
			setShowMenuSelector(false);
		} else {
			navigate("/admin/table");
		}
	};

	/* ---------------- FETCH ORDERS (For Socket) ---------------- */
	const fetchOrders = async () => {
		try {
			const res = await api.post("/admin/orders");
			const activeOrders = res.data.orders.filter(
				(o) => !["completed", "cancelled"].includes(o.status)
			);
			setOrders(activeOrders);
		} catch (err) {
			console.error("Failed to load orders:", err);
		}
	};
	const handleConfirmClose = async () => {
		startLoading("CLOSING_TABLE");
		try {
			await api.post("/admin/closeTable", {
				tableNumber: Number(table),
				paymentType,
			});

			setShowCloseDialog(false);
			setPaymentType("");
			navigate("/admin/table");
		} catch (err) {
			console.log(err.response?.data || err);
		} finally {
			stopLoading();
		}
	};
	const handleCancelAndClose = async () => {
		startLoading("CANCEL_TABLE");
		try {
			await api.post("/admin/changeStatus", {
				orderId: selectedOrder._id,
				status: "cancelled",
			});

			setShowCancelDialog(false);
			navigate("/admin/table");
		} catch (err) {
			console.log(err.response?.data || err);
		} finally {
			stopLoading();
		}
	};

	useEffect(() => {
		fetchtable();
		// eslint-disable-next-line
	}, []);

	/* ---------------- SOCKET CONNECTION ---------------- */
	useEffect(() => {
		if (!tableDetails) return;

		fetchOrders();

		const s = io(import.meta.env.VITE_SOCKET_URL, {
			withCredentials: true,
			autoConnect: false, // Prevents strict mode errors
		});

		socketRef.current = s;

		s.on("connect", () => {
			s.emit("join_room", "admin_room");
		});

		s.on("new_order", (order) => {
			setOrders((prev) => [order, ...prev]);
		});

		s.on("order_updated", (updatedOrder) => {
			setOrders((prev) =>
				prev
					.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
					.filter((o) => !["completed", "cancelled"].includes(o.status))
			);
			// If the updated order is THIS table's order, refresh the view
			if (selectedOrder && updatedOrder._id === selectedOrder._id) {
				fetchtable();
			}
		});

		s.connect();

		return () => {
			s.off("new_order");
			s.off("order_updated");
			s.disconnect();
		};
		// eslint-disable-next-line
	}, [tableDetails]);

	return (
		<Box
			sx={{
				minHeight: "100vh",
				pb: 10,
				// Page Background
				background: darkMode
					? "linear-gradient(135deg, rgba(26, 15, 8, 1) 0%, rgba(44, 24, 16, 1) 100%)"
					: "#fdfbf7",
			}}
		>
			<Container maxWidth="lg" sx={{ pt: 4 }}>
				{/* ---------------- HEADER ---------------- */}
				<Box
					sx={{
						textAlign: "center",
						mb: 4,
						p: 3,
						borderRadius: "16px",
						background: darkMode
							? "rgba(255,255,255,0.05)"
							: "rgba(81, 35, 20, 0.05)",
						border: `1px dashed ${theme.primary}`,
					}}
				>
					<Box
						sx={{
							display: "flex",
							justifyContent: "center",
							alignItems: "center",
							gap: 2,
							mb: 1,
						}}
					>
						<TableRestaurantIcon sx={{ fontSize: 40, color: theme.primary }} />
						<Typography
							variant="h3"
							sx={{
								fontWeight: 900,
								color: textColor,
								textTransform: "uppercase",
								letterSpacing: "1px",
							}}
						>
							Table {table}
						</Typography>
					</Box>
					<Typography sx={{ color: textColor, opacity: 0.7, fontWeight: 600 }}>
						{selectedOrder ? "Active Order" : "Available for Seating"}
					</Typography>
				</Box>

				{/* ---------------- CONTENT AREA ---------------- */}
				{selectedOrder ? (
					<Grid container spacing={4} justifyContent="center">
						{/* ORDER SUMMARY CARD */}
						<Grid item xs={12} md={showMenuSelector ? 5 : 8}>
							<Paper
								elevation={10}
								sx={{
									p: 4,
									borderRadius: "16px",
									background: cardBg,
									backdropFilter: "blur(20px)",
									border: `1px solid ${theme.primary}`,
									position: "sticky",
									top: 20,
								}}
							>
								<Box
									sx={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										mb: 2,
									}}
								>
									<Chip
										icon={<ReceiptLongIcon />}
										label={`Order #${selectedOrder.orderNumber}`}
										sx={{
											bgcolor: theme.primary,
											color: "#fff",
											fontWeight: 800,
										}}
									/>
									<Chip
										icon={<PersonIcon />}
										label={selectedOrder.user?.name ?? "Guest"}
										variant="outlined"
										sx={{
											color: textColor,
											borderColor: theme.primary,
											fontWeight: 700,
										}}
									/>
								</Box>

								<Divider sx={{ my: 2, borderColor: theme.categoryBg }} />

								{/* ITEMS LIST */}
								<Box
									sx={{
										display: "flex",
										flexDirection: "column",
										gap: 2,
										mb: 3,
									}}
								>
									{fetchItem?.map((item) => (
										<Box
											key={item._id}
											sx={{
												display: "flex",
												alignItems: "center",
												justifyContent: "space-between",
												p: 1.5,
												borderRadius: "12px",
												bgcolor: darkMode
													? "rgba(255,255,255,0.05)"
													: "#fcf8f2",
												border: "1px dashed rgba(0,0,0,0.1)",
											}}
										>
											<Box
												sx={{ display: "flex", alignItems: "center", gap: 2 }}
											>
												<Avatar
													src={item.itemId.image}
													sx={{ width: 50, height: 50, borderRadius: "8px" }}
												/>
												<Box>
													<Typography
														sx={{
															fontWeight: 800,
															color: textColor,
															lineHeight: 1.2,
														}}
													>
														{item.itemId.name}
													</Typography>
													<Typography
														variant="caption"
														sx={{ color: textColor, opacity: 0.7 }}
													>
														Size: {item.size}
													</Typography>
												</Box>
											</Box>
											<Typography
												sx={{
													fontWeight: 900,
													color: theme.primary,
													fontSize: "1.1rem",
												}}
											>
												x {item.quantity}
											</Typography>
										</Box>
									))}
								</Box>

								<Divider sx={{ my: 2 }} />

								<Box
									sx={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										mb: 4,
									}}
								>
									<Typography
										variant="h5"
										sx={{ color: textColor, fontWeight: 700 }}
									>
										Total Amount
									</Typography>
									<Typography
										variant="h4"
										sx={{ color: theme.primary, fontWeight: 900 }}
									>
										₹{selectedOrder.totalAmount}
									</Typography>
								</Box>

								{/* ACTIONS */}
								{!showMenuSelector && (
									<Box
										sx={{
											display: "flex",
											gap: 2,
											flexDirection: { xs: "column", sm: "row" },
										}}
									>
										{/* ADD MORE ITEMS (always allowed unless completed/cancelled) */}
										<Button
											fullWidth
											variant="contained"
											startIcon={<AddCircleIcon />}
											disabled={
												loader === "ADDING_ITEMS" ||
												["completed", "cancelled"].includes(
													selectedOrder.status
												)
											}
											onClick={() => setShowMenuSelector(true)}
											sx={{
												bgcolor: theme.secondary,
												color: "#fff",
												borderRadius: "30px",
												fontWeight: 800,
												py: 1.5,
											}}
										>
											Add More Items
										</Button>

										{/* READY → CLOSE & BILL */}
										{selectedOrder.status === "ready" ? (
											<Button
												fullWidth
												variant="contained"
												color="error"
												startIcon={<ReceiptLongIcon />}
												onClick={() => setShowCloseDialog(true)}
												sx={{
													borderRadius: "30px",
													fontWeight: 800,
													py: 1.5,
												}}
											>
												Close & Bill
											</Button>
										) : (
											/* NOT READY → CANCEL */
											<Button
												fullWidth
												variant="outlined"
												color="error"
												startIcon={<CancelIcon />}
												onClick={() => setShowCancelDialog(true)}
												sx={{
													borderRadius: "30px",
													fontWeight: 800,
													py: 1.5,
												}}
											>
												Cancel Order & Close Table
											</Button>
										)}
									</Box>
								)}
							</Paper>
						</Grid>

						{/* MENU SELECTOR (Appears next to order summary on wide screens) */}
						{showMenuSelector && (
							<Grid item xs={12} md={7}>
								<Paper
									elevation={5}
									sx={{
										p: 2,
										borderRadius: "16px",
										background: cardBg,
										border: `1px solid ${theme.secondary}`,
									}}
								>
									<Box
										sx={{
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											mb: 2,
											px: 2,
										}}
									>
										<Typography
											variant="h6"
											sx={{ fontWeight: 800, color: textColor }}
										>
											Add Items to Order
										</Typography>
										<Button
											onClick={() => setShowMenuSelector(false)}
											color="error"
										>
											Cancel
										</Button>
									</Box>
									<AdminMenuSelector
										onClose={handleCloseMenu}
										onAddItems={handleAddItems}
									/>
								</Paper>
							</Grid>
						)}
					</Grid>
				) : (
					/* EMPTY STATE / INITIAL MENU SELECTOR */
					<Paper
						elevation={0}
						sx={{
							p: 3,
							borderRadius: "16px",
							background: "transparent",
						}}
					>
						<AdminMenuSelector
							onClose={handleCloseMenu}
							onAddItems={handleAddItems}
						/>
					</Paper>
				)}
			</Container>
			<Dialog open={showCloseDialog} onClose={() => setShowCloseDialog(false)}>
				<DialogTitle sx={{ fontWeight: 800 }}>
					Close Table & Collect Payment
				</DialogTitle>

				<DialogContent>
					<Typography sx={{ mb: 2 }}>
						Select payment method for this order
					</Typography>

					<Box sx={{ display: "flex", gap: 2 }}>
						<Button
							fullWidth
							variant={paymentType === "cash" ? "contained" : "outlined"}
							onClick={() => setPaymentType("cash")}
						>
							Cash
						</Button>

						<Button
							fullWidth
							variant={paymentType === "upi" ? "contained" : "outlined"}
							onClick={() => setPaymentType("upi")}
						>
							UPI
						</Button>
					</Box>
				</DialogContent>

				<DialogActions sx={{ p: 2 }}>
					<Button
						onClick={() => {
							setShowCloseDialog(false);
							setPaymentType("");
						}}
					>
						Cancel
					</Button>

					<Button
						variant="contained"
						color="error"
						disabled={!paymentType || loader === "CLOSING_TABLE"}
						onClick={handleConfirmClose}
					>
						Confirm & Close
					</Button>
				</DialogActions>
			</Dialog>
			<Dialog
				open={showCancelDialog}
				onClose={() => setShowCancelDialog(false)}
			>
				<DialogTitle sx={{ fontWeight: 800, color: "error.main" }}>
					Cancel Order & Close Table
				</DialogTitle>

				<DialogContent>
					<Typography>
						This order is not completed yet. Are you sure you want to cancel the
						order and free the table?
					</Typography>
				</DialogContent>

				<DialogActions sx={{ p: 2 }}>
					<Button onClick={() => setShowCancelDialog(false)}>
						No, Go Back
					</Button>

					<Button
						variant="contained"
						color="error"
						onClick={handleCancelAndClose}
					>
						Yes, Cancel Order
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
}

export default TakeOrderByTable;
