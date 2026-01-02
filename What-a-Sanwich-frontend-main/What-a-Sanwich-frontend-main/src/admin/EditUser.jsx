import React, { useEffect, useState } from "react";
import {
	handleDeleteUser,
	handleSearchByEmail,
	handleShowAll,
	handleChangerole,
	handleUserOrders,
} from "../api/User.jsx";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

import {
	FormControl,
	MenuItem,
	Select,
	Button,
	TextField,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Box,
	Typography,
	Container,
	Paper,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Chip,
	IconButton,
	Avatar,
	Grid,
	Divider,
	InputAdornment,
} from "@mui/material";

import {
	Search as SearchIcon,
	DeleteOutline as DeleteIcon,
	Edit as EditIcon,
	Visibility as ViewIcon,
	Save as SaveIcon,
	Close as CloseIcon,
	Person as PersonIcon,
	AdminPanelSettings as AdminIcon,
	SoupKitchen as ChefIcon,
	LocalShipping as DeliveryIcon,
	Clear as ClearIcon,
} from "@mui/icons-material";

function User() {
	const [users, setUsers] = useState([]);
	const [editUserId, setEditUserId] = useState(null);
	const [selectedRole, setSelectedRole] = useState("");

	const [searchEmail, setSearchEmail] = useState("");
	const [errorMessage, setErrorMessage] = useState("");

	// VIEW USER + ORDERS
	const [viewUserData, setViewUserData] = useState(null);
	const [viewOrders, setViewOrders] = useState([]);
	const [openModal, setOpenModal] = useState(false);

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- LOAD ALL USERS ---------------- */
	const showAllUser = async () => {
		startLoading("FETCHING_USERS");
		try {
			const res = await handleShowAll();
			setUsers(res.data.users);
			setErrorMessage("");
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- DELETE USER ---------------- */
	const deleteUser = async (userId) => {
		if (!window.confirm("Are you sure you want to delete this user?")) return;
		startLoading("DELETING_USER");
		try {
			await handleDeleteUser(userId);
			await showAllUser();
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- CHANGE ROLE ---------------- */
	const changeRole = async (userId) => {
		if (!selectedRole) {
			alert("Select a role first");
			return;
		}

		startLoading("UPDATING_ROLE");
		try {
			await handleChangerole(userId, selectedRole);
			setEditUserId(null);
			setSelectedRole("");
			await showAllUser();
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- SEARCH USER ---------------- */
	const searchUser = async () => {
		if (!searchEmail.trim()) {
			setErrorMessage("Please enter an email");
			return;
		}

		startLoading("SEARCHING_USER");
		try {
			let res = await handleSearchByEmail(searchEmail);
			setUsers([res.data.user]);
			setErrorMessage("");
		} catch (err) {
			setUsers([]);
			setErrorMessage("No user found with that email");
		} finally {
			stopLoading();
		}
	};

	const clearSearch = () => {
		setSearchEmail("");
		setErrorMessage("");
		showAllUser();
	};

	/* ---------------- VIEW USER ---------------- */
	const handleViewUser = async (user) => {
		setViewUserData(user);
		startLoading("FETCHING_USER_ORDERS");
		try {
			const res = await handleUserOrders(user._id);
			setViewOrders(res.data.orders || []);
			setOpenModal(true);
		} catch (err) {
			console.log("Error fetching user orders:", err);
		} finally {
			stopLoading();
		}
	};

	const closeModal = () => {
		setOpenModal(false);
		setViewUserData(null);
		setViewOrders([]);
	};

	useEffect(() => {
		showAllUser();
	}, []);

	// Helper for Role Icons
	const getRoleIcon = (role) => {
		switch (role) {
			case "admin":
				return <AdminIcon sx={{ mr: 1 }} fontSize="small" />;
			case "chef":
				return <ChefIcon sx={{ mr: 1 }} fontSize="small" />;
			case "delivery":
				return <DeliveryIcon sx={{ mr: 1 }} fontSize="small" />;
			default:
				return <PersonIcon sx={{ mr: 1 }} fontSize="small" />;
		}
	};

	const getRoleColor = (role) => {
		switch (role) {
			case "admin":
				return "error";
			case "chef":
				return "warning";
			case "delivery":
				return "info";
			default:
				return "success";
		}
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
						{["👤", "🔑", "🛡️", "📋", "📦", "🚀"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="xl" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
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
						User Management
					</Typography>
					<Typography variant="h6" color={theme.text} sx={{ opacity: 0.8 }}>
						Manage roles, search users, and view order histories.
					</Typography>
				</Box>

				{/* ---------------- SEARCH BAR ---------------- */}
				<Paper
					elevation={3}
					sx={{
						p: 2,
						mb: 4,
						display: "flex",
						alignItems: "center",
						borderRadius: 4,
						bgcolor: theme.cardBg,
						backdropFilter: "blur(12px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
						}`,
					}}
				>
					<TextField
						fullWidth
						variant="outlined"
						placeholder="Search by Email..."
						value={searchEmail}
						onChange={(e) => setSearchEmail(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon color="action" />
								</InputAdornment>
							),
							sx: {
								borderRadius: 2,
								bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
							},
						}}
						sx={{ mr: 2 }}
					/>
					<Button
						variant="contained"
						size="large"
						onClick={searchUser}
						disabled={loader === "SEARCHING_USER"}
						sx={{
							height: 56,
							px: 4,
							borderRadius: 2,
							fontWeight: "bold",
							mr: 2,
						}}
					>
						{loader === "SEARCHING_USER" ? "Searching..." : "Search"}
					</Button>
					<Button
						variant="outlined"
						size="large"
						onClick={clearSearch}
						color="secondary"
						sx={{ height: 56, px: 3, borderRadius: 2 }}
					>
						Clear
					</Button>
				</Paper>

				{errorMessage && (
					<Typography
						color="error"
						fontWeight="bold"
						textAlign="center"
						mb={3}
						variant="h6"
					>
						{errorMessage}
					</Typography>
				)}

				{/* ---------------- DATA TABLE ---------------- */}
				<TableContainer
					component={Paper}
					sx={{
						borderRadius: 4,
						bgcolor: theme.cardBg,
						backdropFilter: "blur(12px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
						}`,
						boxShadow: "0 8px 32px rgba(0,0,0,0.05)",
					}}
				>
					<Table sx={{ minWidth: 650 }}>
						<TableHead
							sx={{
								bgcolor: darkMode
									? "rgba(255,255,255,0.05)"
									: "rgba(0,0,0,0.03)",
							}}
						>
							<TableRow>
								<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
									#
								</TableCell>
								<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
									Name
								</TableCell>
								<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
									Role
								</TableCell>
								<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
									Email
								</TableCell>
								<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
									Phone
								</TableCell>
								<TableCell
									sx={{
										color: theme.text,
										fontWeight: "bold",
										textAlign: "right",
									}}
								>
									Actions
								</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{users.map((user, index) => (
								<TableRow key={user._id} hover>
									<TableCell sx={{ color: theme.text }}>{index + 1}</TableCell>
									<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
										{user.name}
									</TableCell>
									<TableCell>
										<Chip
											icon={getRoleIcon(user.role)}
											label={user.role.toUpperCase()}
											color={getRoleColor(user.role)}
											size="small"
											sx={{ fontWeight: "bold" }}
										/>
									</TableCell>
									<TableCell sx={{ color: theme.text }}>{user.email}</TableCell>
									<TableCell sx={{ color: theme.text }}>{user.phone}</TableCell>

									<TableCell align="right">
										<Box display="flex" justifyContent="flex-end" gap={1}>
											{/* ROLE EDIT LOGIC */}
											{editUserId === user._id ? (
												<>
													<FormControl size="small" sx={{ minWidth: 120 }}>
														<Select
															value={selectedRole}
															onChange={(e) => setSelectedRole(e.target.value)}
															sx={{ bgcolor: theme.bg, borderRadius: 1 }}
														>
															<MenuItem value="admin">Admin</MenuItem>
															<MenuItem value="customer">Customer</MenuItem>
															<MenuItem value="chef">Chef</MenuItem>
															<MenuItem value="delivery">Delivery</MenuItem>
														</Select>
													</FormControl>

													<IconButton
														color="success"
														onClick={() => changeRole(user._id)}
														disabled={loader === "UPDATING_ROLE"}
													>
														<SaveIcon />
													</IconButton>
													<IconButton
														color="error"
														onClick={() => {
															setEditUserId(null);
															setSelectedRole("");
														}}
													>
														<CloseIcon />
													</IconButton>
												</>
											) : (
												<Button
													variant="outlined"
													size="small"
													startIcon={<EditIcon />}
													onClick={() => {
														setEditUserId(user._id);
														setSelectedRole(user.role);
													}}
													sx={{ borderRadius: 2 }}
												>
													Edit Role
												</Button>
											)}

											<Button
												variant="contained"
												color="info"
												size="small"
												startIcon={<ViewIcon />}
												onClick={() => handleViewUser(user)}
												sx={{ borderRadius: 2, fontWeight: "bold" }}
											>
												Details
											</Button>

											<IconButton
												color="error"
												disabled={loader === "DELETING_USER"}
												onClick={() => deleteUser(user._id)}
											>
												<DeleteIcon />
											</IconButton>
										</Box>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableContainer>

				{/* ---------------- VIEW USER MODAL ---------------- */}
				<Dialog
					open={openModal}
					onClose={closeModal}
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
							pb: 1,
						}}
					>
						<Typography variant="h5" fontWeight="bold" color={theme.text}>
							User Profile
						</Typography>
						<IconButton onClick={closeModal}>
							<CloseIcon sx={{ color: theme.text }} />
						</IconButton>
					</DialogTitle>

					<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
						{viewUserData && (
							<Grid container spacing={4}>
								<Grid
									item
									xs={12}
									md={4}
									sx={{
										textAlign: "center",
										borderRight: { md: `1px solid ${theme.categoryBg}` },
									}}
								>
									<Avatar
										sx={{
											width: 100,
											height: 100,
											mx: "auto",
											mb: 2,
											bgcolor: theme.primary,
											fontSize: 40,
										}}
									>
										{viewUserData.name[0]}
									</Avatar>
									<Typography variant="h5" fontWeight="bold" color={theme.text}>
										{viewUserData.name}
									</Typography>
									<Chip
										label={viewUserData.role.toUpperCase()}
										color={getRoleColor(viewUserData.role)}
										sx={{ mt: 1, fontWeight: "bold" }}
									/>

									<Box mt={3} textAlign="left" sx={{ px: 2 }}>
										<Typography variant="body2" color="text.secondary">
											Email
										</Typography>
										<Typography
											variant="body1"
											color={theme.text}
											fontWeight="500"
											mb={2}
										>
											{viewUserData.email}
										</Typography>

										<Typography variant="body2" color="text.secondary">
											Phone
										</Typography>
										<Typography
											variant="body1"
											color={theme.text}
											fontWeight="500"
										>
											{viewUserData.phone}
										</Typography>
									</Box>
								</Grid>

								<Grid item xs={12} md={8}>
									<Typography
										variant="h6"
										fontWeight="bold"
										color={theme.text}
										mb={2}
									>
										Order History
									</Typography>

									{viewOrders.length === 0 ? (
										<Box
											textAlign="center"
											py={4}
											bgcolor={darkMode ? "rgba(255,255,255,0.05)" : "#f9f9f9"}
											borderRadius={2}
										>
											<Typography color="text.secondary">
												No orders found for this user.
											</Typography>
										</Box>
									) : (
										<Box sx={{ maxHeight: 400, overflowY: "auto", pr: 1 }}>
											{viewOrders.map((order) => (
												<Paper
													key={order._id}
													elevation={0}
													sx={{
														p: 2,
														mb: 2,
														border: `1px solid ${theme.categoryBg}`,
														borderRadius: 2,
														bgcolor: "transparent",
													}}
												>
													<Box
														display="flex"
														justifyContent="space-between"
														mb={1}
													>
														<Typography
															variant="subtitle1"
															fontWeight="bold"
															color={theme.primary}
														>
															#{order.orderNumber}
														</Typography>
														<Chip
															label={order.status.toUpperCase()}
															size="small"
															color={
																order.status === "completed"
																	? "success"
																	: "warning"
															}
														/>
													</Box>

													<Typography variant="body2" color={theme.text}>
														Table: <b>{order.tableNumber || "Takeaway"}</b>
													</Typography>
													<Typography variant="body2" color={theme.text}>
														Items:{" "}
														{order.items.reduce(
															(sum, it) => sum + it.quantity,
															0
														)}{" "}
														| Total:{" "}
														<b>
															₹
															{order.items.reduce(
																(sum, it) =>
																	sum + it.quantity * it.priceAtPurchase,
																0
															)}
														</b>
													</Typography>
												</Paper>
											))}
										</Box>
									)}
								</Grid>
							</Grid>
						)}
					</DialogContent>

					<DialogActions sx={{ p: 2 }}>
						<Button
							onClick={closeModal}
							variant="contained"
							sx={{ px: 4, fontWeight: "bold" }}
						>
							Close
						</Button>
					</DialogActions>
				</Dialog>
			</Container>
		</Box>
	);
}

export default User;
