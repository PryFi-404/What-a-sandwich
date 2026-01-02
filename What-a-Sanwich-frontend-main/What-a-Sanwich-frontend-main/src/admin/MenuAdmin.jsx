import React, { useEffect, useMemo, useState, useRef } from "react";
import {
	Box,
	TextField,
	Switch,
	FormControl,
	MenuItem,
	Select,
	InputLabel,
	Button,
	Card,
	CardContent,
	CardMedia,
	Typography,
	CardActions,
	InputAdornment,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Grid,
	IconButton,
	Chip,
	Avatar,
	Stack,
	Container,
	Paper,
	Tooltip,
	Divider,
} from "@mui/material";

import {
	Search as SearchIcon,
	Edit as EditIcon,
	DeleteOutline as DeleteIcon,
	Add as AddIcon,
	CloudUpload as UploadIcon,
	RestaurantMenu as MenuIcon,
	Category as CategoryIcon,
	FilterList as FilterIcon,
	Close as CloseIcon,
	Save as SaveIcon,
	Cancel as CancelIcon,
} from "@mui/icons-material";

import api from "../api/api.jsx";
import { styled } from "@mui/material/styles";

import {
	handleAddMenu,
	handleShowOneMenu,
	handleUpdateMenu,
	handleDeleteMenu,
	handleToggleAvailability,
} from "../api/Menu.jsx";

import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

/* ---------------- HIDDEN INPUT ---------------- */
const VisuallyHiddenInput = styled("input")({
	clip: "rect(0 0 0 0)",
	clipPath: "inset(50%)",
	height: 1,
	overflow: "hidden",
	position: "absolute",
	bottom: 0,
	left: 0,
	width: 1,
});

/* ---------------- CUSTOM INPUT STYLE ---------------- */
const inputStyle = (theme, darkMode) => ({
	bgcolor: darkMode ? "rgba(255,255,255,0.03)" : "#fff",
	borderRadius: 1,
	"& .MuiOutlinedInput-root": {
		"& fieldset": {
			borderColor: darkMode ? "rgba(255,255,255,0.1)" : "#e0e0e0",
		},
		"&:hover fieldset": { borderColor: theme.primary },
		"&.Mui-focused fieldset": { borderColor: theme.primary },
	},
	"& .MuiInputLabel-root": { color: theme.text },
	"& .MuiInputBase-input": { color: theme.text },
	"& .MuiSvgIcon-root": { color: theme.text },
});

export default function AdminMenu() {
	const { loader, startLoading, stopLoading } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- MENU STATE ---------------- */
	const [menu, setMenu] = useState([]);
	const [search, setSearch] = useState("");

	/* ---------------- CATEGORY STATE ---------------- */
	const [categories, setCategories] = useState([]);
	const [activeCategory, setActiveCategory] = useState("");

	// Manage categories dialog
	const [openCategoryDialog, setOpenCategoryDialog] = useState(false);
	const [catName, setCatName] = useState("");
	const [catImageFile, setCatImageFile] = useState(null);
	const [catImagePreview, setCatImagePreview] = useState(null);
	const [editingCategory, setEditingCategory] = useState(null);
	const [oldCatImageUrl, setOldCatImageUrl] = useState(null);

	/* ---------------- MENU FORM STATE ---------------- */
	const [openAdd, setOpenAdd] = useState(false);
	const [openUpdate, setOpenUpdate] = useState(false);
	const [menuOne, setMenuOne] = useState(null);

	const [uniCode, setUniCode] = useState("");
	const [name, setName] = useState("");
	const [desc, setDesc] = useState("");
	const [imageFile, setImageFile] = useState(null);
	const [imagePreview, setImagePreview] = useState(null);
	const [oldMenuImageUrl, setOldMenuImageUrl] = useState(null);
	const [category, setCategory] = useState("");
	const [subCategory, setSubCategory] = useState("");
	const [numberOfVariant, setNumberOfVariant] = useState(0);
	const [variants, setVariants] = useState([]);
	const [price, setPrice] = useState("");
	const [isVeg, setIsVeg] = useState(true);
	const [isAvailable, setIsAvailable] = useState(true);
	const [prepTime, setPrepTime] = useState("");
	const [discountPrice, setDiscountPrice] = useState("");

	/* ---------------- REFS ---------------- */
	const catPreviewRef = useRef(null);
	const menuPreviewRef = useRef(null);

	/* ---------------- HELPERS ---------------- */
	const resetCategoryForm = () => {
		setCatName("");
		setCatImageFile(null);
		if (catPreviewRef.current) {
			URL.revokeObjectURL(catPreviewRef.current);
			catPreviewRef.current = null;
		}
		setCatImagePreview(null);
		setEditingCategory(null);
		setOldCatImageUrl(null);
	};

	const resetMenuForm = () => {
		setUniCode("");
		setName("");
		setDesc("");
		setImageFile(null);
		if (menuPreviewRef.current) {
			URL.revokeObjectURL(menuPreviewRef.current);
			menuPreviewRef.current = null;
		}
		setImagePreview(null);
		setOldMenuImageUrl(null);
		setCategory("");
		setSubCategory("");
		setNumberOfVariant(0);
		setVariants([]);
		setPrice("");
		setIsVeg(true);
		setIsAvailable(true);
		setPrepTime("");
		setDiscountPrice("");
		setMenuOne(null);
	};

	/* ---------------- LOADERS ---------------- */
	const loadMenu = async () => {
		startLoading("LOADING_MENU");
		try {
			const { data } = await api.get("/admin/showMenu");
			setMenu(data.menu || []);
		} finally {
			stopLoading();
		}
	};

	const loadCategories = async () => {
		try {
			const { data } = await api.post("/users/getAllCategories");
			setCategories(Array.isArray(data.categories) ? data.categories : []);
		} catch (err) {
			console.error("loadCategories:", err);
		}
	};

	useEffect(() => {
		startLoading("LOADING_DATA");
		Promise.all([loadMenu(), loadCategories()]).finally(() => {
			stopLoading();
		});

		return () => {
			if (catPreviewRef.current) URL.revokeObjectURL(catPreviewRef.current);
			if (menuPreviewRef.current) URL.revokeObjectURL(menuPreviewRef.current);
		};
	}, []);

	/* ---------------- FILTER + GROUP ---------------- */
	const filteredMenu = useMemo(() => {
		return menu.filter((m) => {
			const matchesSearch =
				(m.name || "").toLowerCase().includes(search.toLowerCase()) ||
				(m.category?.name || "").toLowerCase().includes(search.toLowerCase());
			const matchesCategory = activeCategory
				? m.category?._id === activeCategory
				: true;
			return matchesSearch && matchesCategory;
		});
	}, [menu, search, activeCategory]);

	const groupedMenu = useMemo(() => {
		return filteredMenu.reduce((acc, item) => {
			const cat = item.category?.name || "Uncategorized";
			if (!acc[cat]) acc[cat] = [];
			acc[cat].push(item);
			return acc;
		}, {});
	}, [filteredMenu]);

	/* ---------------- CATEGORY ACTIONS ---------------- */
	const onCatImageChange = (e) => {
		const file = e.target.files?.[0] ?? null;
		setCatImageFile(file);

		if (catPreviewRef.current) {
			URL.revokeObjectURL(catPreviewRef.current);
			catPreviewRef.current = null;
		}
		if (file) {
			const url = URL.createObjectURL(file);
			catPreviewRef.current = url;
			setCatImagePreview(url);
		} else {
			setCatImagePreview(null);
		}
	};

	const submitCategory = async () => {
		startLoading(editingCategory ? "UPDATING_CATEGORY" : "ADDING_CATEGORY");
		try {
			const fd = new FormData();
			fd.append("name", catName);
			if (catImageFile) fd.append("image", catImageFile);

			if (editingCategory) {
				fd.append("categoryId", editingCategory._id);
				await api.post("/admin/updateCategory", fd);
			} else {
				await api.post("/admin/createCategory", fd);
			}

			await loadCategories();
			resetCategoryForm();
		} catch (err) {
			console.error("submitCategory:", err);
		} finally {
			stopLoading();
		}
	};

	const startEditCategory = (c) => {
		setEditingCategory(c);
		setCatName(c.name || "");
		setOldCatImageUrl(c.image?.url || c.image || null);
		setCatImageFile(null);
		setCatImagePreview(null);
	};

	const toggleCategory = async (id) => {
		startLoading("UPDATING_CATEGORY");
		try {
			await api.post("/admin/toggleCategoryStatus", { categoryId: id });
			await loadCategories();
		} catch (err) {
			console.error("toggleCategory:", err);
		} finally {
			stopLoading();
		}
	};

	const deleteCategory = async (id) => {
		startLoading("DELETING_CATEGORY");
		try {
			await api.post("/admin/deleteCategory", { categoryId: id });
			await loadCategories();
		} catch (err) {
			console.error("deleteCategory:", err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- MENU ACTIONS ---------------- */
	const onMenuImageChange = (e) => {
		const file = e.target.files?.[0] ?? null;
		setImageFile(file);

		if (menuPreviewRef.current) {
			URL.revokeObjectURL(menuPreviewRef.current);
			menuPreviewRef.current = null;
		}
		if (file) {
			const url = URL.createObjectURL(file);
			menuPreviewRef.current = url;
			setImagePreview(url);
		} else {
			setImagePreview(null);
		}
	};

	const openAddDialog = () => {
		resetMenuForm();
		setOpenAdd(true);
	};

	const openUpdateDialog = async (id) => {
		startLoading("LOADING_MENU_ITEM");
		try {
			const res = await handleShowOneMenu(id);
			const m = res.data.menu;
			setMenuOne(m);
			setUniCode(m.uniCode || "");
			setName(m.name || "");
			setDesc(m.description || "");
			setCategory(m.category?._id || "");
			setSubCategory(m.subCategory || "");
			setIsVeg(m.isVeg ?? true);
			setIsAvailable(m.isAvailable ?? true);
			setPrepTime(m.preparationTime ?? "");
			setDiscountPrice(m.discountPrice ?? "");
			setNumberOfVariant(m.variants?.length || 0);

			if (m.variants?.length) {
				setVariants(m.variants);
				setPrice("");
			} else {
				setVariants([]);
				setPrice(m.price ?? "");
			}

			setOldMenuImageUrl(m.image || null);
			setImageFile(null);
			setImagePreview(null);
			setOpenUpdate(true);
		} catch (err) {
			console.error("openUpdateDialog:", err);
		} finally {
			stopLoading();
		}
	};

	// inside AdminMenu.jsx - replace submitAdd
	const submitAdd = async () => {
		startLoading("ADDING_MENU");
		try {
			// quick client-side validations (helpful)
			if (!uniCode?.trim() || !name?.trim() || !desc?.trim()) {
				alert("Please fill Unicode, Name and Description.");
				stopLoading();
				return;
			}
			if (!category) {
				alert("Please select a category.");
				stopLoading();
				return;
			}
			const fd = new FormData();
			fd.append("uniCode", uniCode);
			fd.append("name", name);
			fd.append("description", desc);
			fd.append("category", category); // should be category _id
			fd.append("subCategory", subCategory);
			fd.append("isVeg", isVeg);
			fd.append("isAvailable", isAvailable);
			if (prepTime) fd.append("preparationTime", prepTime);
			if (discountPrice) fd.append("discountPrice", discountPrice);
			if (imageFile) fd.append("image", imageFile);
			if (numberOfVariant > 0) {
				fd.append("variants", JSON.stringify(variants));
			} else {
				fd.append("price", price);
			}

			await handleAddMenu(fd);
			await loadMenu();
			setOpenAdd(false);
			resetMenuForm();
		} catch (err) {
			// print detailed server response if available
			console.error("submitAdd error (detailed):", err.response?.data || err);
			// show user-facing message from server if present
			const serverMsg =
				err.response?.data?.message || err.response?.data?.error || err.message;
			alert("Add failed: " + serverMsg);
		} finally {
			stopLoading();
		}
	};

	const submitUpdate = async () => {
		if (!menuOne) return;
		startLoading("UPDATING_MENU");
		try {
			const fd = new FormData();
			fd.append("uniCode", menuOne.uniCode);
			fd.append("name", name);
			fd.append("description", desc);
			fd.append("category", category); // should be category _id
			fd.append("subCategory", subCategory);
			fd.append("isVeg", isVeg);
			fd.append("isAvailable", isAvailable);
			if (prepTime) fd.append("preparationTime", prepTime);
			if (discountPrice) fd.append("discountPrice", discountPrice);
			if (imageFile) fd.append("image", imageFile);

			if (numberOfVariant > 0) {
				fd.append("variants", JSON.stringify(variants));
			} else {
				fd.append("price", price);
			}

			console.log("Updating menu — payload check:", {
				uniCode: menuOne.uniCode,
				name,
				category,
				price,
				numberOfVariant,
				variants,
			});
			console.log("FormData category:", fd.get("category"));

			await handleUpdateMenu(fd);
			await loadMenu();
			setOpenUpdate(false);
			resetMenuForm();
		} catch (err) {
			console.error(
				"submitUpdate error (detailed):",
				err.response?.data || err
			);
			const serverMsg =
				err.response?.data?.message || err.response?.data?.error || err.message;
			alert("Update failed: " + serverMsg);
		} finally {
			stopLoading();
		}
	};

	const removeMenu = async (uniCode) => {
		startLoading("DELETING_MENU");
		try {
			await handleDeleteMenu(uniCode);
			await loadMenu();
		} catch (err) {
			console.error("removeMenu:", err);
		} finally {
			stopLoading();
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
						{["🍕", "🍔", "🍟", "🌭", "🍿", "🥤"][i % 6]}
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
						Menu Management
					</Typography>
					<Typography variant="h6" color={theme.text} sx={{ opacity: 0.8 }}>
						Organize your food items, categories, and pricing.
					</Typography>
				</Box>

				{/* ---------------- CONTROLS BAR ---------------- */}
				<Paper
					elevation={3}
					sx={{
						p: 2,
						mb: 4,
						display: "flex",
						alignItems: "center",
						flexWrap: "wrap",
						gap: 2,
						borderRadius: 4,
						bgcolor: theme.cardBg,
						backdropFilter: "blur(12px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)"
						}`,
					}}
				>
					<TextField
						fullWidth
						placeholder="Search Menu Items..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon sx={{ color: theme.text }} />
								</InputAdornment>
							),
						}}
						sx={{ flex: 1, minWidth: 250, ...inputStyle(theme, darkMode) }}
					/>

					<Box display="flex" gap={2}>
						<Button
							variant="outlined"
							size="large"
							startIcon={<CategoryIcon />}
							onClick={() => setOpenCategoryDialog(true)}
							sx={{
								height: 56,
								borderRadius: 2,
								borderColor: theme.text,
								color: theme.text,
							}}
						>
							Categories
						</Button>
						<Button
							variant="contained"
							size="large"
							startIcon={<AddIcon />}
							onClick={openAddDialog}
							sx={{
								height: 56,
								px: 4,
								borderRadius: 2,
								fontWeight: "bold",
								bgcolor: theme.primary,
								"&:hover": { bgcolor: "#e65100" },
							}}
						>
							Add Menu
						</Button>
					</Box>
				</Paper>

				{/* ---------------- CATEGORY FILTER CHIPS ---------------- */}
				<Box
					sx={{
						display: "flex",
						gap: 2,
						mb: 4,
						overflowX: "auto",
						pb: 2,
						px: 1,
					}}
				>
					<Chip
						label="All Items"
						onClick={() => setActiveCategory("")}
						icon={
							<FilterIcon
								style={{ color: activeCategory === "" ? "#fff" : theme.text }}
							/>
						}
						clickable
						sx={{
							fontWeight: "bold",
							borderRadius: 2,
							px: 1,
							bgcolor: activeCategory === "" ? theme.primary : theme.cardBg,
							color: activeCategory === "" ? "#fff" : theme.text,
							border: `1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
							}`,
							"&:hover": {
								bgcolor:
									activeCategory === ""
										? theme.primary
										: "rgba(255,255,255,0.1)",
							},
						}}
					/>
					{categories
						.filter((c) => c.isActive)
						.map((c) => {
							const imgSrc = c.image?.url || c.image || "";
							const isActive = activeCategory === c._id;
							return (
								<Chip
									key={c._id}
									label={c.name}
									avatar={<Avatar src={imgSrc} />}
									onClick={() => setActiveCategory(c._id)}
									clickable
									sx={{
										fontWeight: "bold",
										borderRadius: 2,
										borderColor: theme.categoryBg,
										bgcolor: isActive ? theme.primary : theme.cardBg,
										color: isActive ? "#fff" : theme.text,
										border: `1px solid ${
											darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
										}`,
										"&:hover": {
											bgcolor: isActive
												? theme.primary
												: "rgba(255,255,255,0.1)",
										},
									}}
								/>
							);
						})}
				</Box>

				{/* ---------------- MENU GRID ---------------- */}
				{Object.keys(groupedMenu).map((cat) => (
					<Box key={cat} sx={{ mb: 6 }}>
						<Typography
							variant="h5"
							fontWeight="bold"
							color={theme.text}
							sx={{ mb: 3, pl: 1, borderLeft: `5px solid ${theme.primary}` }}
						>
							&nbsp;{cat}
						</Typography>

						<Grid container spacing={3}>
							{groupedMenu[cat].map((item) => (
								<Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>
									<Card
										sx={{
											height: "100%",
											display: "flex",
											flexDirection: "column",
											borderRadius: 4,
											bgcolor: theme.cardBg,
											backdropFilter: "blur(12px)",
											border: `1px solid ${
												darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
											}`,
											boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
											transition: "transform 0.2s",
											position: "relative",
											overflow: "hidden",
											"&:hover": { transform: "translateY(-5px)" },
										}}
									>
										{/* Active/Inactive Overlay Strip */}
										{!item.isAvailable && (
											<Box
												sx={{
													position: "absolute",
													top: 0,
													left: 0,
													right: 0,
													bgcolor: "rgba(0,0,0,0.6)",
													color: "white",
													textAlign: "center",
													py: 0.5,
													zIndex: 2,
												}}
											>
												<Typography variant="caption" fontWeight="bold">
													UNAVAILABLE
												</Typography>
											</Box>
										)}

										<CardMedia
											component="img"
											height="180"
											image={item.image}
											sx={{ objectFit: "cover" }}
										/>

										<CardContent sx={{ flexGrow: 1 }}>
											<Box
												display="flex"
												justifyContent="space-between"
												alignItems="start"
												mb={1}
											>
												<Typography
													variant="h6"
													fontWeight="bold"
													color={theme.text}
													sx={{ lineHeight: 1.2 }}
												>
													{item.name}
												</Typography>
												<Chip
													label={item.isVeg ? "VEG" : "NON-VEG"}
													color={item.isVeg ? "success" : "error"}
													size="small"
													variant="outlined"
													sx={{
														height: 20,
														fontSize: "0.65rem",
														fontWeight: "bold",
													}}
												/>
											</Box>

											<Typography
												variant="body2"
												color="text.secondary"
												sx={{
													mb: 2,
													height: 40,
													overflow: "hidden",
													textOverflow: "ellipsis",
													display: "-webkit-box",
													WebkitLineClamp: 2,
													WebkitBoxOrient: "vertical",
												}}
											>
												{item.description}
											</Typography>

											<Typography
												variant="h6"
												color={theme.primary}
												fontWeight="bold"
											>
												₹ {item.variants?.[0]?.price || item.price}
											</Typography>
										</CardContent>

										<Divider sx={{ borderColor: theme.categoryBg }} />

										<CardActions
											sx={{ justifyContent: "space-between", px: 2, py: 1.5 }}
										>
											<Box>
												<Tooltip title="Toggle Availability">
													<Switch
														size="small"
														color="success"
														checked={Boolean(item.isAvailable)}
														onChange={async () => {
															await handleToggleAvailability(
																item.uniCode,
																!item.isAvailable
															);
															await loadMenu();
														}}
													/>
												</Tooltip>
												<Tooltip title="Featured Item">
													<Switch
														size="small"
														color="warning"
														checked={Boolean(item.isFeatured)}
														onChange={async () => {
															await api.post("/admin/toggleFeatured", {
																uniCode: item.uniCode,
															});
															loadMenu();
														}}
													/>
												</Tooltip>
											</Box>

											<Box>
												<IconButton
													size="small"
													sx={{ color: theme.text }}
													onClick={() => openUpdateDialog(item._id)}
												>
													<EditIcon />
												</IconButton>
												<IconButton
													size="small"
													color="error"
													onClick={() => removeMenu(item.uniCode)}
												>
													<DeleteIcon />
												</IconButton>
											</Box>
										</CardActions>
									</Card>
								</Grid>
							))}
						</Grid>
					</Box>
				))}

				{/* ---------------- ADD / UPDATE MENU DIALOG ---------------- */}
				<Dialog
					open={openAdd || openUpdate}
					onClose={() => {
						setOpenAdd(false);
						setOpenUpdate(false);
						resetMenuForm();
					}}
					fullWidth
					maxWidth="md"
					PaperProps={{
						sx: {
							borderRadius: 4,
							bgcolor: theme.cardBg,
							backdropFilter: "blur(20px)",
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
						<Typography variant="h5" fontWeight="bold" color={theme.text}>
							{openAdd ? "Add New Item" : "Update Menu Item"}
						</Typography>
						<IconButton
							onClick={() => {
								setOpenAdd(false);
								setOpenUpdate(false);
							}}
						>
							<CloseIcon sx={{ color: theme.text }} />
						</IconButton>
					</DialogTitle>

					<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
						<Grid container spacing={3} sx={{ mt: 0.5 }}>
							<Grid item xs={6}>
								<TextField
									label="Unicode (ID)"
									fullWidth
									disabled={openUpdate}
									value={uniCode}
									onChange={(e) => setUniCode(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>
							<Grid item xs={6}>
								<TextField
									label="Item Name"
									fullWidth
									value={name}
									onChange={(e) => setName(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>
							<Grid item xs={12}>
								<TextField
									label="Description"
									fullWidth
									multiline
									rows={2}
									value={desc}
									onChange={(e) => setDesc(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>

							<Grid item xs={6}>
								<FormControl fullWidth sx={inputStyle(theme, darkMode)}>
									<InputLabel sx={{ color: theme.text }}>Category</InputLabel>
									<Select
										value={category}
										onChange={(e) => setCategory(e.target.value)}
									>
										{categories
											.filter((c) => c.isActive !== false)
											.map((c) => (
												<MenuItem key={c._id} value={c._id}>
													<Stack
														direction="row"
														spacing={1}
														alignItems="center"
													>
														<Avatar
															src={c.image?.url || c.image}
															sx={{ width: 24, height: 24 }}
														/>
														<Typography>{c.name}</Typography>
													</Stack>
												</MenuItem>
											))}
									</Select>
								</FormControl>
							</Grid>

							<Grid item xs={6}>
								<TextField
									label="Sub Category"
									fullWidth
									value={subCategory}
									onChange={(e) => setSubCategory(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>

							{/* Price & Variants Logic */}
							<Grid item xs={12}>
								<Typography variant="subtitle2" color={theme.text} mb={1}>
									Pricing Strategy
								</Typography>
								<FormControl
									fullWidth
									size="small"
									sx={inputStyle(theme, darkMode)}
								>
									<InputLabel sx={{ color: theme.text }}>
										Variant Count
									</InputLabel>
									<Select
										value={numberOfVariant}
										onChange={(e) => {
											const n = Number(e.target.value);
											setNumberOfVariant(n);
											setVariants(
												Array.from({ length: n }, () => ({
													size: "",
													price: "",
												}))
											);
										}}
									>
										{[0, 1, 2, 3].map((n) => (
											<MenuItem key={n} value={n}>
												{n === 0
													? "Single Price (No Variants)"
													: `${n} Variants`}
											</MenuItem>
										))}
									</Select>
								</FormControl>
							</Grid>

							{variants.map((v, i) => (
								<Grid item xs={6} key={i} container spacing={1}>
									<Grid item xs={6}>
										<TextField
											label={`Size ${i + 1}`}
											fullWidth
											size="small"
											value={v.size}
											onChange={(e) => {
												const x = [...variants];
												x[i].size = e.target.value;
												setVariants(x);
											}}
											sx={inputStyle(theme, darkMode)}
										/>
									</Grid>
									<Grid item xs={6}>
										<TextField
											label={`Price ${i + 1}`}
											type="number"
											fullWidth
											size="small"
											value={v.price}
											onChange={(e) => {
												const x = [...variants];
												x[i].price = e.target.value;
												setVariants(x);
											}}
											sx={inputStyle(theme, darkMode)}
										/>
									</Grid>
								</Grid>
							))}

							{numberOfVariant === 0 && (
								<Grid item xs={6}>
									<TextField
										label="Base Price (₹)"
										type="number"
										fullWidth
										value={price}
										onChange={(e) => setPrice(e.target.value)}
										sx={inputStyle(theme, darkMode)}
									/>
								</Grid>
							)}

							<Grid item xs={6}>
								<TextField
									label="Discount Price (Optional)"
									fullWidth
									value={discountPrice}
									onChange={(e) => setDiscountPrice(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>

							<Grid item xs={6}>
								<TextField
									label="Prep Time (mins)"
									fullWidth
									value={prepTime}
									onChange={(e) => setPrepTime(e.target.value)}
									sx={inputStyle(theme, darkMode)}
								/>
							</Grid>

							{/* Image Upload */}
							<Grid item xs={12}>
								<Box
									border={`1px dashed ${
										darkMode ? "rgba(255,255,255,0.2)" : theme.text
									}`}
									borderRadius={2}
									p={2}
									textAlign="center"
								>
									<Button
										component="label"
										startIcon={<UploadIcon />}
										sx={{ mb: 2, color: theme.text }}
									>
										Upload Dish Image
										<VisuallyHiddenInput
											type="file"
											onChange={onMenuImageChange}
										/>
									</Button>

									<Box display="flex" justifyContent="center" gap={2}>
										{oldMenuImageUrl && (
											<Box textAlign="center">
												<Typography
													variant="caption"
													display="block"
													color={theme.text}
												>
													Current
												</Typography>
												<Avatar
													src={oldMenuImageUrl}
													variant="rounded"
													sx={{ width: 80, height: 60 }}
												/>
											</Box>
										)}
										{imagePreview && (
											<Box textAlign="center">
												<Typography
													variant="caption"
													display="block"
													color="success.main"
												>
													New
												</Typography>
												<Avatar
													src={imagePreview}
													variant="rounded"
													sx={{
														width: 80,
														height: 60,
														border: "2px solid green",
													}}
												/>
											</Box>
										)}
									</Box>
								</Box>
							</Grid>

							{/* Toggles */}
							<Grid item xs={12} display="flex" justifyContent="space-around">
								<Box display="flex" alignItems="center" gap={1}>
									<Typography color={theme.text}>Vegetarian?</Typography>
									<Switch
										color="success"
										checked={isVeg}
										onChange={(e) => setIsVeg(e.target.checked)}
									/>
								</Box>
								<Box display="flex" alignItems="center" gap={1}>
									<Typography color={theme.text}>Available?</Typography>
									<Switch
										color="warning"
										checked={isAvailable}
										onChange={(e) => setIsAvailable(e.target.checked)}
									/>
								</Box>
							</Grid>
						</Grid>
					</DialogContent>

					<DialogActions sx={{ p: 2 }}>
						<Button
							onClick={() => {
								setOpenAdd(false);
								setOpenUpdate(false);
								resetMenuForm();
							}}
							sx={{ color: theme.text }}
						>
							Cancel
						</Button>
						<Button
							variant="contained"
							onClick={openAdd ? submitAdd : submitUpdate}
							disabled={loader === "ADDING_MENU" || loader === "UPDATING_MENU"}
							sx={{
								px: 4,
								fontWeight: "bold",
								bgcolor: theme.primary,
								"&:hover": { bgcolor: "#e65100" },
							}}
						>
							{openAdd ? "Save Item" : "Update Item"}
						</Button>
					</DialogActions>
				</Dialog>

				{/* ---------------- MANAGE CATEGORIES DIALOG ---------------- */}
				<Dialog
					open={openCategoryDialog}
					onClose={() => {
						setOpenCategoryDialog(false);
						resetCategoryForm();
					}}
					fullWidth
					maxWidth="sm"
					PaperProps={{
						sx: {
							borderRadius: 4,
							bgcolor: theme.cardBg,
							backdropFilter: "blur(20px)",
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
						<Typography variant="h5" fontWeight="bold" color={theme.text}>
							Manage Categories
						</Typography>
						<IconButton
							onClick={() => {
								setOpenCategoryDialog(false);
								resetCategoryForm();
							}}
						>
							<CloseIcon sx={{ color: theme.text }} />
						</IconButton>
					</DialogTitle>

					<DialogContent dividers sx={{ borderColor: theme.categoryBg }}>
						{/* Add/Edit Form */}
						<Box
							mb={4}
							p={2}
							border={`1px solid ${
								darkMode ? "rgba(255,255,255,0.1)" : theme.categoryBg
							}`}
							borderRadius={2}
						>
							<Grid container spacing={2} alignItems="center">
								<Grid item xs={12}>
									<TextField
										label="Category Name"
										fullWidth
										size="small"
										value={catName}
										onChange={(e) => setCatName(e.target.value)}
										sx={inputStyle(theme, darkMode)}
									/>
								</Grid>
								<Grid item xs={6}>
									<Button
										component="label"
										variant="outlined"
										fullWidth
										startIcon={<UploadIcon />}
										sx={{ color: theme.text, borderColor: theme.text }}
									>
										Image
										<VisuallyHiddenInput
											type="file"
											onChange={onCatImageChange}
										/>
									</Button>
								</Grid>
								<Grid item xs={6} display="flex" justifyContent="center">
									{(catImagePreview || oldCatImageUrl) && (
										<Avatar
											src={catImagePreview || oldCatImageUrl}
											variant="rounded"
											sx={{ width: 40, height: 40 }}
										/>
									)}
								</Grid>
								<Grid item xs={12}>
									<Button
										fullWidth
										variant="contained"
										onClick={submitCategory}
										disabled={
											loader === "ADDING_CATEGORY" ||
											loader === "UPDATING_CATEGORY"
										}
										sx={{
											bgcolor: theme.primary,
											"&:hover": { bgcolor: "#e65100" },
										}}
									>
										{editingCategory ? "Update Category" : "Add New Category"}
									</Button>
								</Grid>
							</Grid>
						</Box>

						{/* List Categories */}
						<Stack spacing={2}>
							{categories.map((c) => (
								<Paper
									key={c._id}
									elevation={0}
									sx={{
										p: 1.5,
										display: "flex",
										alignItems: "center",
										border: `1px solid ${
											darkMode ? "rgba(255,255,255,0.1)" : theme.categoryBg
										}`,
										bgcolor: "transparent",
									}}
								>
									<Avatar src={c.image?.url || c.image} sx={{ mr: 2 }} />
									<Typography
										sx={{ flex: 1, color: theme.text, fontWeight: "bold" }}
									>
										{c.name}
									</Typography>

									<IconButton
										size="small"
										onClick={() => startEditCategory(c)}
										sx={{ color: theme.primary }}
									>
										<EditIcon />
									</IconButton>
									<IconButton
										size="small"
										onClick={() => deleteCategory(c._id)}
										color="error"
									>
										<DeleteIcon />
									</IconButton>

									<Button
										size="small"
										variant={c.isActive ? "outlined" : "contained"}
										color={c.isActive ? "warning" : "success"}
										onClick={() => toggleCategory(c._id)}
										sx={{ ml: 1, fontSize: "0.7rem" }}
									>
										{c.isActive ? "Disable" : "Enable"}
									</Button>
								</Paper>
							))}
						</Stack>
					</DialogContent>
				</Dialog>
			</Container>
		</Box>
	);
}
