import React, { useEffect, useState } from "react";
import api from "../api/api.jsx";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";
import {
	Box,
	Typography,
	TextField,
	InputAdornment,
	Grid,
	Card,
	CardMedia,
	CardContent,
	Button,
	Chip,
	IconButton,
	Avatar,
	Divider,
	Paper,
	Badge,
} from "@mui/material";
import {
	Search as SearchIcon,
	Close as CloseIcon,
	Add as AddIcon,
	Check as CheckIcon,
	DeleteOutline as DeleteIcon,
} from "@mui/icons-material";

function AdminMenuSelector({ onClose, onAddItems }) {
	const [menu, setMenu] = useState([]);
	const [filteredMenu, setFilteredMenu] = useState([]);
	const [selectedItems, setSelectedItems] = useState([]);
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState("All");

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- FETCH MENU ---------------- */
	const fetchMenu = async () => {
		startLoading("FETCHING_MENU_SELECTOR");
		try {
			const res = await api.get("/users/showMenu");
			setMenu(res.data.menu);
			setFilteredMenu(res.data.menu);
		} catch (err) {
			console.log(err);
		} finally {
			stopLoading();
		}
	};

	useEffect(() => {
		fetchMenu();
	}, []);

	/* ---------------- FILTER ---------------- */
	// const categories = ["All", ...new Set(menu.map((m) => m.category))];
	const categories = [
		"All",
		...new Set(menu.map((m) => m.category?.name).filter(Boolean)),
	];

	useEffect(() => {
		let list = menu;

		if (category !== "All") {
			list = list.filter((m) => m.category?.name === category);
		}

		if (search.trim()) {
			list = list.filter(
				(m) =>
					m.name.toLowerCase().includes(search.toLowerCase()) ||
					m.category?.name.toLowerCase().includes(search.toLowerCase())
			);
		}

		setFilteredMenu(list);
	}, [category, search, menu]);

	/* ---------------- SELECT ITEM ---------------- */
	const handleSelect = (menuItem, size, price) => {
		setSelectedItems((prev) => {
			const exists = prev.find(
				(i) => i.uniCode === menuItem.uniCode && i.size === size
			);

			if (exists) {
				return prev.map((i) =>
					i.uniCode === menuItem.uniCode && i.size === size
						? { ...i, quantity: i.quantity + 1 }
						: i
				);
			}

			return [
				...prev,
				{
					uniCode: menuItem.uniCode,
					name: menuItem.name,
					image: menuItem.image,
					size,
					quantity: 1,
					priceAtPurchase: price,
				},
			];
		});
	};

	const handleConfirm = () => {
		if (selectedItems.length === 0) return;
		onAddItems(selectedItems);
	};

	// Helper to remove item from current selection (Optional UI enhancement)
	const handleRemove = (uniCode, size) => {
		setSelectedItems((prev) =>
			prev.filter((i) => !(i.uniCode === uniCode && i.size === size))
		);
	};

	return (
		// OUTER OVERLAY (Glassmorphism)
		<Box
			sx={{
				position: "fixed",
				top: 0,
				left: 0,
				width: "100%",
				height: "100%",
				bgcolor: "rgba(0,0,0,0.6)",
				backdropFilter: "blur(8px)",
				zIndex: 9999, // High z-index to sit on top of everything
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				p: 2,
			}}
		>
			{/* MAIN CONTENT CARD */}
			<Paper
				elevation={24}
				sx={{
					width: "100%",
					maxWidth: "1000px",
					height: "90%",
					borderRadius: 4,
					display: "flex",
					flexDirection: "column",
					bgcolor: theme.bg, // Use theme background
					overflow: "hidden",
					border: `1px solid ${
						darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
					}`,
				}}
			>
				{/* HEADER */}
				<Box
					sx={{
						p: 3,
						borderBottom: `1px solid ${theme.categoryBg}`,
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						bgcolor: theme.cardBg,
					}}
				>
					<Typography variant="h5" fontWeight={800} color={theme.text}>
						Select Menu Items
					</Typography>
					<IconButton onClick={onClose} sx={{ color: theme.text }}>
						<CloseIcon />
					</IconButton>
				</Box>

				{/* SEARCH & FILTER BAR */}
				<Box sx={{ p: 3, bgcolor: theme.bg }}>
					{/* Search */}
					<TextField
						fullWidth
						placeholder="Search for dishes..."
						variant="outlined"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon sx={{ color: theme.text }} />
								</InputAdornment>
							),
							sx: {
								borderRadius: 3,
								bgcolor: theme.cardBg,
								color: theme.text,
								"& fieldset": { borderColor: "transparent" },
							},
						}}
						sx={{ mb: 2 }}
					/>

					{/* Categories (Scrollable) */}
					<Box
						sx={{
							display: "flex",
							gap: 1.5,
							overflowX: "auto",
							pb: 1,
							"&::-webkit-scrollbar": { height: 6 },
							"&::-webkit-scrollbar-thumb": {
								bgcolor: theme.primary,
								borderRadius: 4,
							},
						}}
					>
						{categories.map((c) => (
							<Chip
								key={c}
								label={c}
								onClick={() => setCategory(c)}
								clickable
								disabled={loader === "FETCHING_MENU_SELECTOR"}
								sx={{
									fontWeight: "bold",
									fontSize: "0.9rem",
									bgcolor: category === c ? theme.primary : theme.cardBg,
									color: category === c ? "#fff" : theme.text,
									border: `1px solid ${
										category === c ? theme.primary : theme.categoryBg
									}`,
									"&:hover": {
										bgcolor: category === c ? theme.primary : theme.categoryBg,
									},
								}}
							/>
						))}
					</Box>
				</Box>

				{/* SCROLLABLE MENU GRID */}
				<Box
					sx={{
						flexGrow: 1,
						overflowY: "auto",
						p: 3,
						bgcolor: darkMode ? "rgba(0,0,0,0.2)" : "#f9f9f9",
					}}
				>
					<Grid container spacing={2}>
						{filteredMenu.map((item) => (
							<Grid item xs={12} sm={6} md={4} key={item.uniCode}>
								<Card
									sx={{
										display: "flex",
										flexDirection: "column",
										height: "100%",
										borderRadius: 3,
										bgcolor: theme.cardBg,
										boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
										transition: "transform 0.2s",
										"&:hover": { transform: "translateY(-4px)" },
									}}
								>
									<Box sx={{ position: "relative" }}>
										<CardMedia
											component="img"
											height="140"
											image={item.image}
											alt={item.name}
											sx={{ objectFit: "cover" }}
										/>
										<Box
											sx={{
												position: "absolute",
												bottom: 0,
												left: 0,
												right: 0,
												background:
													"linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
												p: 1,
											}}
										>
											<Typography
												variant="subtitle1"
												fontWeight={700}
												color="white"
												sx={{ textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}
											>
												{item.name}
											</Typography>
										</Box>
									</Box>

									<CardContent sx={{ p: 2, pt: 1.5, flexGrow: 1 }}>
										<Box
											sx={{
												display: "flex",
												flexWrap: "wrap",
												gap: 1,
												mt: 1,
											}}
										>
											{item.variants.map((v) => (
												<Button
													key={v.size}
													variant="outlined"
													size="small"
													onClick={() => handleSelect(item, v.size, v.price)}
													startIcon={<AddIcon fontSize="small" />}
													sx={{
														borderRadius: 2,
														textTransform: "none",
														fontSize: "0.75rem",
														borderColor: theme.categoryBg,
														color: theme.text,
														"&:hover": {
															borderColor: theme.primary,
															color: theme.primary,
															bgcolor: "rgba(255, 107, 53, 0.1)",
														},
													}}
												>
													{v.size.toUpperCase()} - ₹{v.price}
												</Button>
											))}
										</Box>
									</CardContent>
								</Card>
							</Grid>
						))}
					</Grid>
				</Box>

				{/* FOOTER: SELECTED ITEMS & ACTIONS */}
				<Box
					sx={{
						p: 3,
						bgcolor: theme.cardBg,
						borderTop: `1px solid ${theme.categoryBg}`,
						boxShadow: "0 -4px 20px rgba(0,0,0,0.1)",
					}}
				>
					{/* Selected Items Summary */}
					{selectedItems.length > 0 && (
						<Box sx={{ mb: 2 }}>
							<Typography
								variant="subtitle2"
								color={theme.text}
								sx={{ mb: 1, opacity: 0.7 }}
							>
								Current Selection ({selectedItems.length})
							</Typography>
							<Box
								sx={{
									display: "flex",
									gap: 1.5,
									overflowX: "auto",
									pb: 1,
									"&::-webkit-scrollbar": { height: 4 },
									"&::-webkit-scrollbar-thumb": {
										bgcolor: "#ccc",
										borderRadius: 4,
									},
								}}
							>
								{selectedItems.map((s, i) => (
									<Chip
										key={i}
										avatar={<Avatar src={s.image} />}
										label={`${s.quantity}x ${s.name} (${s.size})`}
										onDelete={() => handleRemove(s.uniCode, s.size)}
										deleteIcon={<DeleteIcon />}
										sx={{
											bgcolor: darkMode ? "rgba(255,255,255,0.1)" : "#f1f1f1",
											color: theme.text,
											fontWeight: 600,
										}}
									/>
								))}
							</Box>
						</Box>
					)}

					{/* Action Buttons */}
					<Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
						<Button
							variant="text"
							onClick={onClose}
							sx={{ color: theme.text, fontWeight: "bold" }}
						>
							Cancel
						</Button>
						<Button
							variant="contained"
							onClick={handleConfirm}
							disabled={selectedItems.length === 0}
							startIcon={<CheckIcon />}
							sx={{
								bgcolor: theme.primary,
								fontWeight: "bold",
								px: 4,
								borderRadius: 2,
								boxShadow: "0 4px 14px rgba(255, 107, 53, 0.4)",
								"&:hover": { bgcolor: "#e65100" },
							}}
						>
							Add{" "}
							{selectedItems.length > 0
								? `${selectedItems.length} Items`
								: "Items"}
						</Button>
					</Box>
				</Box>
			</Paper>
		</Box>
	);
}

export default AdminMenuSelector;
