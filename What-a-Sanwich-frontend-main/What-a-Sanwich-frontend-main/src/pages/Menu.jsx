import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api.jsx";
import { useThemeContext } from "../context/ThemeContext";
import all from "../assets/all.jpeg";

import {
	Box,
	TextField,
	Card,
	CardActions,
	CardContent,
	CardMedia,
	Button,
	Typography,
	Container,
	InputAdornment,
	CircularProgress,
	Avatar,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import { useDispatch } from "react-redux";
import { add, calculateTotals } from "../slices/cartSlice.js";
import { useLoader } from "../context/LoaderContext";

function Menu() {
	const { darkMode, theme } = useThemeContext();

	const [allMenu, setAllMenu] = useState([]);
	const [categories, setCategories] = useState([]);

	const [selectedCategory, setSelectedCategory] = useState("");
	const [search, setSearch] = useState("");

	const [showDrawer, setShowDrawer] = useState(false);
	const [selectedItem, setSelectedItem] = useState(null);
	const [selectedVariant, setSelectedVariant] = useState(null);

	const dispatch = useDispatch();
	const { startLoading, stopLoading, loader } = useLoader();

	const loadMenu = async () => {
		const { data } = await api.get("/users/showMenu");
		setAllMenu((data.menu || []).filter((i) => i.isAvailable));
	};

	const loadCategories = async () => {
		const { data } = await api.post("/users/getAllCategories");
		setCategories(data.categories || []);
	};

	useEffect(() => {
		const loadAll = async () => {
			startLoading("LOAD_MENU");
			try {
				await Promise.all([loadMenu(), loadCategories()]);
			} catch (err) {
				console.error("Failed to load menu/categories:", err);
			} finally {
				stopLoading();
			}
		};
		loadAll();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const menu = useMemo(() => {
		return allMenu.filter((item) => {
			const matchCategory =
				!selectedCategory || item.category?.name === selectedCategory;

			const searchText = search.toLowerCase();
			const matchSearch =
				!search ||
				item.name.toLowerCase().includes(searchText) ||
				item.category?.name.toLowerCase().includes(searchText);

			return matchCategory && matchSearch;
		});
	}, [allMenu, selectedCategory, search]);

	const groupedMenu = useMemo(() => {
		// 1️⃣ sort items by their MIN variant price
		const sortedMenu = [...menu].sort((a, b) => {
			const minPriceA = Math.min(...a.variants.map((v) => v.price));
			const minPriceB = Math.min(...b.variants.map((v) => v.price));

			return minPriceA - minPriceB; // ascending
		});

		// 2️⃣ group by category name
		return sortedMenu.reduce((acc, item) => {
			const catName = item.category?.name || "Others";
			if (!acc[catName]) acc[catName] = [];
			acc[catName].push(item);
			return acc;
		}, {});
	}, [menu]);

	const handleAdd = (item) => {
		if (loader) return;

		setSelectedItem(item);
		setSelectedVariant(null);

		if (item.variants.length === 1) {
			startLoading("ADD_TO_CART");
			try {
				dispatch(
					add({
						uniCode: item.uniCode,
						name: item.name,
						image: item.image,
						size: item.variants[0].size,
						priceAtPurchase: item.variants[0].price,
						quantity: 1,
					})
				);
				dispatch(calculateTotals());
			} catch (err) {
				console.error("Failed to add to cart:", err);
			} finally {
				stopLoading();
			}
		} else {
			setShowDrawer(true);
		}
	};

	const confirmVariant = () => {
		if (!selectedItem || !selectedVariant) return;
		if (loader) return;

		startLoading("ADD_TO_CART");
		try {
			dispatch(
				add({
					uniCode: selectedItem.uniCode,
					name: selectedItem.name,
					image: selectedItem.image,
					size: selectedVariant.size,
					priceAtPurchase: selectedVariant.price,
					quantity: 1,
				})
			);
			dispatch(calculateTotals());
			setShowDrawer(false);
			setSelectedItem(null);
			setSelectedVariant(null);
		} catch (err) {
			console.error("confirmVariant error:", err);
		} finally {
			stopLoading();
		}
	};

	const loaderMessage = (key) => {
		switch (key) {
			case "LOAD_MENU":
				return "Loading menu…";
			case "ADD_TO_CART":
				return "Adding item to cart…";
			default:
				return "Please wait…";
		}
	};

	return (
		<>
			{loader && (
				<Box
					sx={{
						position: "fixed",
						inset: 0,
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						background: darkMode
							? "rgba(28, 16, 8, 0.85)"
							: "rgba(245, 230, 211, 0.85)",
						backdropFilter: "blur(12px)",
						zIndex: 2000,
						pointerEvents: "auto",
						animation: "fadeIn 0.3s ease-out",
						"@keyframes fadeIn": {
							"0%": { opacity: 0 },
							"100%": { opacity: 1 },
						},
					}}
				>
					<Box
						sx={{
							bgcolor: theme.cardBg,
							backdropFilter: "blur(10px)",
							padding: { xs: 3, sm: 3.5, md: 4 },
							borderRadius: { xs: 3, md: 4 },
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: { xs: 2, md: 2.5 },
							minWidth: { xs: 260, sm: 280, md: 300 },
							maxWidth: { xs: "90%", sm: "80%", md: "auto" },
							boxShadow: `0 20px 60px ${
								darkMode ? "rgba(255, 107, 53, 0.5)" : "rgba(213, 35, 0, 0.4)"
							}`,
							border: `2px solid ${theme.primary}`,
							animation: "scaleIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
							"@keyframes scaleIn": {
								"0%": {
									opacity: 0,
									transform: "scale(0.8)",
								},
								"100%": {
									opacity: 1,
									transform: "scale(1)",
								},
							},
						}}
					>
						<Box
							sx={{
								position: "relative",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<CircularProgress
								size={{ xs: 50, md: 60 }}
								thickness={4}
								sx={{
									color: theme.primary,
									"& .MuiCircularProgress-circle": {
										strokeLinecap: "round",
									},
								}}
							/>
							<Box
								sx={{
									position: "absolute",
									fontSize: { xs: "1.5rem", md: "1.8rem" },
									animation: "rotate 2s linear infinite",
									"@keyframes rotate": {
										"0%": { transform: "rotate(0deg)" },
										"100%": { transform: "rotate(360deg)" },
									},
								}}
							>
								🍔
							</Box>
						</Box>
						<Typography
							variant="h6"
							sx={{
								color: theme.text,
								fontWeight: 700,
								textAlign: "center",
								fontSize: { xs: "0.95rem", sm: "1rem", md: "1.1rem" },
							}}
						>
							{loaderMessage(loader)}
						</Typography>
						<Box
							sx={{
								width: "100%",
								height: "4px",
								bgcolor: theme.categoryBg,
								borderRadius: "10px",
								overflow: "hidden",
								position: "relative",
							}}
						>
							<Box
								sx={{
									position: "absolute",
									left: 0,
									top: 0,
									height: "100%",
									width: "40%",
									background: theme.categoryActiveBg,
									borderRadius: "10px",
									animation: "slide 1.5s ease-in-out infinite",
									"@keyframes slide": {
										"0%": { left: "-40%" },
										"100%": { left: "100%" },
									},
								}}
							/>
						</Box>
					</Box>
				</Box>
			)}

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
				sx={{
					position: "fixed",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					overflow: "hidden",
					zIndex: -1,
					pointerEvents: "none",
				}}
			>
				{[...Array(8)].map((_, i) => (
					<Box
						key={`burger-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "28px", sm: "35px", md: "50px", lg: "55px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `floatUp ${10 + Math.random() * 10}s linear infinite`,
							animationDelay: `${Math.random() * 5}s`,
							opacity: darkMode ? 0.15 : 0.1,
							transform: "rotate(0deg)",
							"@keyframes floatUp": {
								"0%": {
									transform: "translateY(0) rotate(0deg)",
									opacity: darkMode ? 0.15 : 0.1,
								},
								"50%": {
									opacity: darkMode ? 0.25 : 0.15,
								},
								"100%": {
									transform: "translateY(-100vh) rotate(360deg)",
									opacity: 0,
								},
							},
						}}
					>
						🍔
					</Box>
				))}

				{[...Array(6)].map((_, i) => (
					<Box
						key={`pizza-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "32px", sm: "40px", md: "55px", lg: "60px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `floatUpSpin ${
								12 + Math.random() * 8
							}s linear infinite`,
							animationDelay: `${Math.random() * 6}s`,
							opacity: darkMode ? 0.15 : 0.1,
							"@keyframes floatUpSpin": {
								"0%": {
									transform: "translateY(0) translateX(0) rotate(0deg)",
									opacity: darkMode ? 0.15 : 0.1,
								},
								"50%": {
									transform:
										"translateY(-50vh) translateX(50px) rotate(180deg)",
									opacity: darkMode ? 0.25 : 0.15,
								},
								"100%": {
									transform:
										"translateY(-100vh) translateX(-50px) rotate(360deg)",
									opacity: 0,
								},
							},
						}}
					>
						🍕
					</Box>
				))}

				{[...Array(10)].map((_, i) => (
					<Box
						key={`fries-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "22px", sm: "28px", md: "40px", lg: "45px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `zigzagFloat ${
								8 + Math.random() * 7
							}s ease-in-out infinite`,
							animationDelay: `${Math.random() * 4}s`,
							opacity: darkMode ? 0.12 : 0.08,
							"@keyframes zigzagFloat": {
								"0%": {
									transform: "translateY(0) translateX(0) rotate(-15deg)",
									opacity: darkMode ? 0.12 : 0.08,
								},
								"25%": {
									transform: "translateY(-25vh) translateX(30px) rotate(5deg)",
									opacity: darkMode ? 0.2 : 0.12,
								},
								"50%": {
									transform:
										"translateY(-50vh) translateX(-30px) rotate(-10deg)",
									opacity: darkMode ? 0.25 : 0.15,
								},
								"75%": {
									transform: "translateY(-75vh) translateX(40px) rotate(10deg)",
									opacity: darkMode ? 0.2 : 0.12,
								},
								"100%": {
									transform: "translateY(-100vh) translateX(0) rotate(-15deg)",
									opacity: 0,
								},
							},
						}}
					>
						🍟
					</Box>
				))}

				{[...Array(5)].map((_, i) => (
					<Box
						key={`hotdog-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "26px", sm: "32px", md: "45px", lg: "50px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `sideFloat ${
								15 + Math.random() * 10
							}s linear infinite`,
							animationDelay: `${Math.random() * 7}s`,
							opacity: darkMode ? 0.13 : 0.09,
							"@keyframes sideFloat": {
								"0%": {
									transform: "translateX(-100px) translateY(0) rotate(45deg)",
									opacity: darkMode ? 0.13 : 0.09,
								},
								"50%": {
									transform:
										"translateX(100px) translateY(-50vh) rotate(-45deg)",
									opacity: darkMode ? 0.22 : 0.14,
								},
								"100%": {
									transform:
										"translateX(-100px) translateY(-100vh) rotate(45deg)",
									opacity: 0,
								},
							},
						}}
					>
						🌭
					</Box>
				))}

				{[...Array(7)].map((_, i) => (
					<Box
						key={`taco-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "30px", sm: "36px", md: "48px", lg: "52px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `waveFloat ${
								11 + Math.random() * 9
							}s ease-in-out infinite`,
							animationDelay: `${Math.random() * 5}s`,
							opacity: darkMode ? 0.14 : 0.1,
							"@keyframes waveFloat": {
								"0%": {
									transform:
										"translateY(0) translateX(0) scale(0.8) rotate(0deg)",
									opacity: darkMode ? 0.14 : 0.1,
								},
								"33%": {
									transform:
										"translateY(-33vh) translateX(60px) scale(1.2) rotate(120deg)",
									opacity: darkMode ? 0.24 : 0.16,
								},
								"66%": {
									transform:
										"translateY(-66vh) translateX(-40px) scale(0.9) rotate(240deg)",
									opacity: darkMode ? 0.2 : 0.13,
								},
								"100%": {
									transform:
										"translateY(-100vh) translateX(0) scale(0.8) rotate(360deg)",
									opacity: 0,
								},
							},
						}}
					>
						🌮
					</Box>
				))}

				{[...Array(6)].map((_, i) => (
					<Box
						key={`donut-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "28px", sm: "36px", md: "50px", lg: "55px" },
							left: `${Math.random() * 100}%`,
							top: `${-10 + Math.random() * 120}%`,
							animation: `spinFloat ${9 + Math.random() * 8}s linear infinite`,
							animationDelay: `${Math.random() * 6}s`,
							opacity: darkMode ? 0.16 : 0.11,
							"@keyframes spinFloat": {
								"0%": {
									transform: "translateY(0) rotate(0deg) scale(1)",
									opacity: darkMode ? 0.16 : 0.11,
								},
								"50%": {
									transform: "translateY(-50vh) rotate(720deg) scale(1.5)",
									opacity: darkMode ? 0.26 : 0.17,
								},
								"100%": {
									transform: "translateY(-100vh) rotate(1440deg) scale(1)",
									opacity: 0,
								},
							},
						}}
					>
						🍩
					</Box>
				))}

				{[...Array(20)].map((_, i) => (
					<Box
						key={`sparkle-${i}`}
						sx={{
							position: "absolute",
							width: { xs: "3px", sm: "4px", md: "6px" },
							height: { xs: "3px", sm: "4px", md: "6px" },
							borderRadius: "50%",
							background: darkMode
								? "radial-gradient(circle, #ff6b35, #f77f00)"
								: "radial-gradient(circle, #d62300, #f5a623)",
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `twinkle ${
								2 + Math.random() * 4
							}s ease-in-out infinite`,
							animationDelay: `${Math.random() * 3}s`,
							"@keyframes twinkle": {
								"0%, 100%": { opacity: 0, transform: "scale(1)" },
								"50%": { opacity: 1, transform: "scale(2)" },
							},
						}}
					/>
				))}
			</Box>

			<Box
				sx={{
					position: "relative",
					zIndex: 1,
					minHeight: "100vh",
					py: { xs: 3, md: 5 },
					// pb: { xs: 0, md: 8 },
					pb: { xs: 6, sm: 6, md: 8 },
				}}
			>
				<Container
					maxWidth="xl"
					sx={{
						px: { xs: 2, sm: 3, md: 3 },
					}}
				>
					<Box
						sx={{
							mb: { xs: 2.5, sm: 3, md: 5 },
							textAlign: "center",
							position: "relative",
						}}
					>
						<Typography
							variant="h3"
							component="h1"
							sx={{
								fontWeight: 900,
								fontSize: {
									xs: "2rem",
									sm: "2.5rem",
									md: "3.5rem",
									lg: "4.5rem",
								},
								background: darkMode
									? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
									: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
								backgroundClip: "text",
								WebkitBackgroundClip: "text",
								WebkitTextFillColor: "transparent",
								letterSpacing: { xs: "2px", sm: "3px", md: "6px", lg: "8px" },
								textTransform: "uppercase",
								position: "relative",
								display: "inline-block",
								animation:
									"slideInDown 1s ease-out, titlePulse 3s ease-in-out infinite",
								"@keyframes slideInDown": {
									"0%": {
										opacity: 0,
										transform: "translateY(-50px)",
									},
									"100%": {
										opacity: 1,
										transform: "translateY(0)",
									},
								},
								"@keyframes titlePulse": {
									"0%, 100%": { transform: "scale(1)" },
									"50%": { transform: "scale(1.05)" },
								},
								"&::before": {
									content: '""',
									position: "absolute",
									bottom: { xs: "-6px", md: "-10px" },
									left: "50%",
									transform: "translateX(-50%)",
									width: "60%",
									height: { xs: "3px", md: "4px" },
									background: `linear-gradient(90deg, transparent, ${theme.primary}, transparent)`,
									animation: "glow 2s ease-in-out infinite",
									"@keyframes glow": {
										"0%, 100%": { opacity: 0.5, width: "60%" },
										"50%": { opacity: 1, width: "80%" },
									},
								},
								"&::after": {
									content: '"🍔"',
									position: "absolute",
									top: { xs: "-10px", sm: "-15px", md: "-20px" },
									right: { xs: "-20px", sm: "-25px", md: "-35px" },
									fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2.5rem" },
									animation: "bounce 2s ease-in-out infinite",
									"@keyframes bounce": {
										"0%, 100%": { transform: "translateY(0) rotate(0deg)" },
										"50%": { transform: "translateY(-10px) rotate(15deg)" },
									},
								},
							}}
						>
							Our Menu
						</Typography>
						<Typography
							sx={{
								color: theme.text,
								fontSize: { xs: "0.75rem", sm: "0.85rem", md: "1.1rem" },
								mt: { xs: 1.5, md: 2 },
								letterSpacing: { xs: "1px", md: "2px" },
								fontWeight: 600,
								animation: "fadeIn 2s ease-out",
								textShadow: darkMode ? "0 2px 10px rgba(0,0,0,0.5)" : "none",
								"@keyframes fadeIn": {
									"0%": { opacity: 0 },
									"100%": { opacity: 1 },
								},
							}}
						>
							Discover Our Exquisite Selection
						</Typography>
					</Box>

					<TextField
						fullWidth
						label="Search item or category"
						value={search}
						disabled={!!loader}
						onChange={(e) => setSearch(e.target.value)}
						InputProps={{
							endAdornment: (
								<InputAdornment position="end">
									<SearchIcon
										sx={{
											color: theme.primary,
											fontSize: { xs: "1.25rem", md: "1.5rem" },
										}}
									/>
								</InputAdornment>
							),
						}}
						sx={{
							mb: { xs: 3, md: 4 },
							bgcolor: theme.cardBg,
							borderRadius: { xs: 2, md: 3 },
							backdropFilter: "blur(10px)",
							boxShadow: `0 8px 32px ${
								darkMode ? "rgba(255, 107, 53, 0.2)" : "rgba(213, 35, 0, 0.2)"
							}`,
							"& .MuiOutlinedInput-root": {
								borderRadius: { xs: 2, md: 3 },
								color: theme.text,
								fontSize: { xs: "0.9rem", md: "1rem" },
								"&:hover fieldset": {
									borderColor: theme.primary,
								},
								"&.Mui-focused fieldset": {
									borderColor: theme.primary,
									borderWidth: "2px",
								},
							},
							"& .MuiInputLabel-root": {
								color: theme.text,
								fontSize: { xs: "0.9rem", md: "1rem" },
							},
							"& .MuiInputLabel-root.Mui-focused": {
								color: theme.primary,
							},
						}}
					/>

					<Box
						sx={{
							display: { xs: "none", sm: "none", md: "flex" },
							gap: { md: 2, lg: 2.5 },
							mb: { md: 4 },
							overflowX: "auto",
							pb: 2,
							pt: 1,
							"&::-webkit-scrollbar": {
								height: "6px",
							},
							"&::-webkit-scrollbar-track": {
								background: darkMode
									? "rgba(255, 107, 53, 0.1)"
									: "rgba(213, 35, 0, 0.1)",
								borderRadius: "10px",
							},
							"&::-webkit-scrollbar-thumb": {
								background: theme.categoryActiveBg,
								borderRadius: "10px",
							},
						}}
					>
						<Box
							onClick={() => setSelectedCategory("")}
							sx={{
								cursor: "pointer",
								textAlign: "center",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								transition: "all 0.3s ease",
								"&:hover": {
									transform: "translateY(-5px) scale(1.05)",
								},
							}}
						>
							<Box
								sx={{
									width: { md: 75, lg: 80 },
									height: { md: 75, lg: 80 },
									borderRadius: "50%",
									overflow: "hidden",
									boxShadow: !selectedCategory
										? `0 8px 25px ${
												darkMode
													? "rgba(255, 107, 53, 0.6)"
													: "rgba(213, 35, 0, 0.5)"
										  }`
										: `0 2px 10px ${
												darkMode
													? "rgba(255, 107, 53, 0.2)"
													: "rgba(213, 35, 0, 0.2)"
										  }`,
									mb: 0.5,
									border: !selectedCategory
										? `3px solid ${theme.primary}`
										: "3px solid transparent",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									bgcolor: theme.categoryBg,
								}}
							>
								<Avatar
									src={all}
									alt="All"
									sx={{
										width: "100%",
										height: "100%",
										bgcolor: "transparent",
									}}
								/>
							</Box>
							<Typography
								fontWeight={700}
								fontSize={{ md: 10, lg: 11 }}
								sx={{ color: theme.text }}
							>
								All
							</Typography>
						</Box>

						{categories
							.filter((c) => c.isActive)
							.map((c) => (
								<Box
									key={c._id}
									onClick={() => setSelectedCategory(c.name)}
									sx={{
										cursor: "pointer",
										textAlign: "center",
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										transition: "all 0.3s ease",
										"&:hover": {
											transform: "translateY(-5px) scale(1.05)",
										},
									}}
								>
									<Box
										sx={{
											width: { md: 75, lg: 80 },
											height: { md: 75, lg: 80 },
											borderRadius: "50%",
											overflow: "hidden",
											boxShadow:
												selectedCategory === c.name
													? `0 8px 25px ${
															darkMode
																? "rgba(255, 107, 53, 0.6)"
																: "rgba(213, 35, 0, 0.5)"
													  }`
													: `0 2px 10px ${
															darkMode
																? "rgba(255, 107, 53, 0.2)"
																: "rgba(213, 35, 0, 0.2)"
													  }`,
											mb: 0.5,
											border:
												selectedCategory === c.name
													? `3px solid ${theme.primary}`
													: "3px solid transparent",
										}}
									>
										{c.image && (
											<img
												src={c.image.url}
												alt={c.name}
												style={{
													width: "100%",
													height: "100%",
													objectFit: "cover",
												}}
											/>
										)}
									</Box>
									<Typography
										fontWeight={700}
										fontSize={{ md: 10, lg: 11 }}
										sx={{ color: theme.text }}
									>
										{c.name}
									</Typography>
								</Box>
							))}
					</Box>

					<Box
						sx={{
							display: { xs: "flex", sm: "flex", md: "none" },
							gap: { xs: 1.5, sm: 2 },
							mb: { xs: 3, sm: 4 },
						}}
					>
						<Box
							sx={{
								width: { xs: 75, sm: 85 },
								flexShrink: 0,
								overflowY: "auto",
								maxHeight: { xs: "75vh", sm: "80vh" },
								"&::-webkit-scrollbar": {
									width: 0,
									display: "none",
								},
								scrollbarWidth: "none",
								msOverflowStyle: "none",
							}}
						>
							<Box
								onClick={() => setSelectedCategory("")}
								sx={{
									cursor: "pointer",
									textAlign: "center",
									p: { xs: 0.6, sm: 0.8 },
									mb: { xs: 1.2, sm: 1.5 },
									borderRadius: "50%",
									aspectRatio: "1/1",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									transition: "all 0.3s ease",
									border: !selectedCategory
										? `2px solid ${theme.primary}`
										: "2px solid transparent",
									boxShadow: !selectedCategory
										? `0 6px 20px ${
												darkMode
													? "rgba(255, 107, 53, 0.5)"
													: "rgba(213, 35, 0, 0.4)"
										  }`
										: `0 2px 8px ${
												darkMode
													? "rgba(255, 107, 53, 0.2)"
													: "rgba(213, 35, 0, 0.1)"
										  }`,
									"&:active": {
										transform: "scale(0.95)",
									},
								}}
							>
								<Box
									sx={{
										width: { xs: 42, sm: 50 },
										height: { xs: 42, sm: 50 },
										borderRadius: "50%",
										overflow: "hidden",
										mb: 0.3,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<Avatar
										src={all}
										alt="All"
										sx={{
											width: "100%",
											height: "100%",
											bgcolor: "transparent",
										}}
									/>
								</Box>
								<Typography
									fontSize={{ xs: 8, sm: 9 }}
									fontWeight={700}
									sx={{ color: theme.text }}
								>
									All
								</Typography>
							</Box>

							{categories
								.filter((c) => c.isActive)
								.map((c) => (
									<Box
										key={c._id}
										onClick={() => setSelectedCategory(c.name)}
										sx={{
											cursor: "pointer",
											textAlign: "center",
											p: { xs: 0.6, sm: 0.8 },
											mb: { xs: 1.2, sm: 1.5 },
											borderRadius: "50%",
											aspectRatio: "1/1",
											display: "flex",
											flexDirection: "column",
											alignItems: "center",
											justifyContent: "center",
											transition: "all 0.3s ease",
											border:
												selectedCategory === c.name
													? `2px solid ${theme.primary}`
													: "2px solid transparent",
											boxShadow:
												selectedCategory === c.name
													? `0 6px 20px ${
															darkMode
																? "rgba(255, 107, 53, 0.5)"
																: "rgba(213, 35, 0, 0.4)"
													  }`
													: `0 2px 8px ${
															darkMode
																? "rgba(255, 107, 53, 0.2)"
																: "rgba(213, 35, 0, 0.1)"
													  }`,
											"&:active": {
												transform: "scale(0.95)",
											},
										}}
									>
										{c.image && (
											<Box
												sx={{
													width: { xs: 42, sm: 50 },
													height: { xs: 42, sm: 50 },
													borderRadius: "50%",
													overflow: "hidden",
													mb: 0.3,
													display: "flex",
													alignItems: "center",
													justifyContent: "center",
												}}
											>
												<img
													src={c.image.url}
													alt={c.name}
													style={{
														width: "100%",
														height: "100%",
														objectFit: "cover",
													}}
												/>
											</Box>
										)}
										<Typography
											fontSize={{ xs: 8, sm: 9 }}
											fontWeight={700}
											sx={{ color: theme.text }}
										>
											{c.name}
										</Typography>
									</Box>
								))}
						</Box>

						<Box
							sx={{
								width: "1px",
								bgcolor: darkMode
									? "rgba(255, 107, 53, 0.3)"
									: "rgba(213, 35, 0, 0.2)",
								flexShrink: 0,
							}}
						/>

						<Box
							sx={{
								flex: 1,
								overflowY: "auto",
								maxHeight: { xs: "75vh", sm: "80vh" },
								pr: { xs: 0.5, sm: 1 },
								"&::-webkit-scrollbar": {
									width: 0,
									display: "none",
								},
								scrollbarWidth: "none",
								msOverflowStyle: "none",
							}}
						>
							{Object.keys(groupedMenu).map((cat) => (
								<Box key={cat} mb={{ xs: 2.5, sm: 3 }}>
									<Typography
										variant="h6"
										fontWeight={800}
										mb={{ xs: 1.5, sm: 2 }}
										sx={{
											color: theme.text,
											fontSize: { xs: "0.9rem", sm: "1rem" },
										}}
									>
										{cat}
									</Typography>

									<Box
										sx={{
											display: "flex",
											flexDirection: "column",
											gap: { xs: 1.5, sm: 2 },
										}}
									>
										{groupedMenu[cat].map((item, index) => (
											<Card
												key={item._id}
												sx={{
													display: "flex",
													flexDirection: "row",
													alignItems: "center",
													background: theme.cardBg,
													backdropFilter: "blur(10px)",
													borderRadius: { xs: 2, sm: 3 },
													overflow: "visible",
													boxShadow: `0 4px 16px ${
														darkMode
															? "rgba(255, 107, 53, 0.2)"
															: "rgba(213, 35, 0, 0.15)"
													}`,
													transition: "all 0.3s ease",
													animation: `fadeInUp 0.5s ease-out ${
														index * 0.1
													}s both`,
													p: { xs: 1.2, sm: 1.5 },
													"@keyframes fadeInUp": {
														"0%": {
															opacity: 0,
															transform: "translateY(20px)",
														},
														"100%": {
															opacity: 1,
															transform: "translateY(0)",
														},
													},
													"&:active": {
														transform: "scale(0.98)",
														boxShadow: `0 2px 8px ${
															darkMode
																? "rgba(255, 107, 53, 0.15)"
																: "rgba(213, 35, 0, 0.1)"
														}`,
													},
												}}
											>
												<Box
													sx={{
														width: { xs: 65, sm: 70 },
														height: { xs: 65, sm: 70 },
														minWidth: { xs: 65, sm: 70 },
														borderRadius: { xs: 1.5, sm: 2 },
														overflow: "hidden",
														position: "relative",
														mr: { xs: 1.2, sm: 1.5 },
													}}
												>
													<CardMedia
														component="img"
														image={item.image}
														alt={item.name}
														sx={{
															width: "100%",
															height: "100%",
															objectFit: "cover",
														}}
													/>
												</Box>

												<Box
													sx={{ flex: 1, minWidth: 0, mr: { xs: 0.8, sm: 1 } }}
												>
													<Typography
														fontWeight={700}
														fontSize={{ xs: 13, sm: 14 }}
														sx={{
															color: theme.text,
															mb: 0.3,
															lineHeight: 1.3,
														}}
													>
														{item.name}
													</Typography>
													<Typography
														variant="body2"
														fontSize={{ xs: 10, sm: 11 }}
														sx={{
															color: darkMode ? "#bdc3c7" : "#8b7355",
															mb: 0.5,
															display: "-webkit-box",
															WebkitLineClamp: 2,
															WebkitBoxOrient: "vertical",
															overflow: "hidden",
															lineHeight: 1.3,
														}}
													>
														{item.description}
													</Typography>
													<Typography
														fontWeight={800}
														fontSize={{ xs: 14, sm: 15 }}
														sx={{ color: theme.primary }}
													>
														₹ {item.variants[0].price}/-
													</Typography>
												</Box>

												<Box
													sx={{
														width: "1px",
														height: { xs: 50, sm: 55 },
														bgcolor: darkMode
															? "rgba(255, 107, 53, 0.3)"
															: "rgba(213, 35, 0, 0.2)",
														mx: { xs: 0.8, sm: 1 },
													}}
												/>

												<Button
													variant="contained"
													size="small"
													onClick={() => handleAdd(item)}
													disabled={!!loader}
													sx={{
														minWidth: "auto",
														width: { xs: 45, sm: 50 },
														height: { xs: 45, sm: 50 },
														borderRadius: "50%",
														fontWeight: 800,
														fontSize: { xs: "0.7rem", sm: "0.75rem" },
														background: darkMode
															? "linear-gradient(135deg, #ff6b35 0%, #f77f00 100%)"
															: "linear-gradient(135deg, #d62300 0%, #f5a623 100%)",
														boxShadow: `0 4px 12px ${
															darkMode
																? "rgba(255, 107, 53, 0.4)"
																: "rgba(213, 35, 0, 0.4)"
														}`,
														transition: "all 0.3s ease",
														display: "flex",
														flexDirection: "column",
														alignItems: "center",
														justifyContent: "center",
														padding: 0,
														"&:hover": {
															background: darkMode
																? "linear-gradient(135deg, #e85a25 0%, #e07000 100%)"
																: "linear-gradient(135deg, #c01f00 0%, #e09513 100%)",
															transform: "scale(1.05)",
														},
														"&:active": {
															transform: "scale(0.95)",
														},
													}}
												>
													Add +
												</Button>
											</Card>
										))}
									</Box>
								</Box>
							))}
						</Box>
					</Box>

					<Box
						sx={{
							display: { xs: "none", sm: "none", md: "block" },
							pb: { md: 3 },
						}}
					>
						{Object.keys(groupedMenu).map((cat) => (
							<Box key={cat} mb={{ md: 4, lg: 5 }}>
								<Typography
									variant="h5"
									fontWeight={800}
									mb={{ md: 2, lg: 2.5 }}
									sx={{
										color: theme.text,
										fontSize: { md: "1.3rem", lg: "1.5rem" },
									}}
								>
									{cat}
								</Typography>

								<Box
									sx={{
										display: "grid",
										gridTemplateColumns: {
											md: "repeat(3, 1fr)",
											lg: "repeat(4, 1fr)",
										},
										gap: { md: 2, lg: 2.5 },
									}}
								>
									{groupedMenu[cat].map((item, index) => (
										<Card
											key={item._id}
											sx={{
												display: "flex",
												flexDirection: "column",
												background: theme.cardBg,
												backdropFilter: "blur(10px)",
												borderRadius: { md: 2.5, lg: 3 },
												overflow: "hidden",
												boxShadow: `0 8px 32px ${
													darkMode
														? "rgba(255, 107, 53, 0.2)"
														: "rgba(213, 35, 0, 0.2)"
												}`,
												transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
												position: "relative",
												animation: `fadeInUp 0.6s ease-out ${
													index * 0.05
												}s both`,
												"@keyframes fadeInUp": {
													"0%": {
														opacity: 0,
														transform: "translateY(30px)",
													},
													"100%": {
														opacity: 1,
														transform: "translateY(0)",
													},
												},
												"&:hover": {
													transform: "translateY(-12px) scale(1.05)",
													boxShadow: `0 20px 40px ${
														darkMode
															? "rgba(255, 107, 53, 0.4)"
															: "rgba(213, 35, 0, 0.35)"
													}`,
													"& .card-image": {
														transform: "scale(1.15) rotate(2deg)",
													},
													"& .add-button": {
														background: darkMode
															? "linear-gradient(135deg, #e85a25 0%, #e07000 100%)"
															: "linear-gradient(135deg, #c01f00 0%, #e09513 100%)",
														transform: "scale(1.05)",
													},
												},
												"&::before": {
													content: '""',
													position: "absolute",
													top: 0,
													left: 0,
													right: 0,
													height: "4px",
													background: theme.categoryActiveBg,
													opacity: 0,
													transition: "opacity 0.3s ease",
												},
												"&:hover::before": {
													opacity: 1,
												},
											}}
										>
											<Box
												sx={{
													width: "100%",
													height: { md: 150, lg: 160 },
													overflow: "hidden",
													position: "relative",
												}}
											>
												<CardMedia
													component="img"
													image={item.image}
													alt={item.name}
													className="card-image"
													sx={{
														height: "100%",
														width: "100%",
														objectFit: "cover",
														transition:
															"transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
													}}
												/>
												<Box
													sx={{
														position: "absolute",
														bottom: 0,
														left: 0,
														right: 0,
														height: "50%",
														background:
															"linear-gradient(to top, rgba(0,0,0,0.5), transparent)",
													}}
												/>
											</Box>
											<Box
												sx={{
													display: "flex",
													flexDirection: "column",
													flexGrow: 1,
												}}
											>
												<CardContent
													sx={{ flexGrow: 1, p: { md: 1.8, lg: 2 } }}
												>
													<Typography
														gutterBottom
														variant="h6"
														component="h2"
														sx={{
															fontWeight: 800,
															fontSize: { md: 13, lg: 14 },
															color: theme.text,
															mb: 1,
															lineHeight: 1.3,
														}}
													>
														{item.name}
													</Typography>
													<Typography
														variant="body2"
														sx={{
															color: darkMode ? "#bdc3c7" : "#8b7355",
															mb: 1.5,
															fontSize: { md: 11, lg: 12 },
															lineHeight: 1.4,
															minHeight: { md: 30, lg: 32 },
															display: "-webkit-box",
															WebkitLineClamp: 2,
															WebkitBoxOrient: "vertical",
															overflow: "hidden",
															textOverflow: "ellipsis",
														}}
													>
														{item.description}
													</Typography>
													<Typography
														variant="h5"
														sx={{
															color: theme.primary,
															fontWeight: 900,
															fontSize: { md: 15, lg: 16 },
														}}
													>
														₹ {item.variants[0].price}
													</Typography>
												</CardContent>
												<CardActions sx={{ p: { md: 1.8, lg: 2 }, pt: 0 }}>
													<Button
														fullWidth
														variant="contained"
														size="small"
														className="add-button"
														onClick={() => handleAdd(item)}
														disabled={!!loader}
														sx={{
															fontWeight: 800,
															fontSize: { md: 12, lg: 13 },
															py: { md: 0.7, lg: 0.8 },
															background: theme.categoryActiveBg,
															borderRadius: { md: 1.2, lg: 1.5 },
															boxShadow: `0 4px 15px ${
																darkMode
																	? "rgba(255, 107, 53, 0.3)"
																	: "rgba(213, 35, 0, 0.3)"
															}`,
															transition: "all 0.3s ease",
															textTransform: "uppercase",
															letterSpacing: "1px",
														}}
													>
														Add
													</Button>
												</CardActions>
											</Box>
										</Card>
									))}
								</Box>
							</Box>
						))}
					</Box>
				</Container>
			</Box>

			<SwipeableDrawer
				anchor="bottom"
				open={showDrawer}
				onClose={() => setShowDrawer(false)}
				onOpen={() => {}}
				sx={{
					"& .MuiDrawer-paper": {
						borderTopLeftRadius: { xs: 20, sm: 24 },
						borderTopRightRadius: { xs: 20, sm: 24 },
						background: darkMode
							? "linear-gradient(to bottom, #1a2332 0%, #0f3460 100%)"
							: "linear-gradient(to bottom, #fff5e6 0%, #ffe8cc 100%)",
						boxShadow: `0 -10px 40px ${
							darkMode ? "rgba(255, 107, 53, 0.3)" : "rgba(213, 35, 0, 0.3)"
						}`,
						maxHeight: { xs: "75vh", sm: "80vh" },
					},
				}}
			>
				<Box
					sx={{
						p: { xs: 2, sm: 2.5, md: 4 },
						display: "flex",
						flexDirection: "column",
						maxHeight: { xs: "75vh", sm: "80vh" },
					}}
				>
					<Box
						sx={{
							width: { xs: "50px", sm: "60px" },
							height: { xs: "4px", sm: "5px" },
							bgcolor: darkMode
								? "rgba(255, 107, 53, 0.4)"
								: "rgba(213, 35, 0, 0.3)",
							borderRadius: "10px",
							mx: "auto",
							mb: { xs: 1.5, sm: 2 },
						}}
					/>

					<Typography
						variant="h5"
						sx={{
							mb: { xs: 1.5, sm: 2 },
							fontWeight: 800,
							textAlign: "center",
							color: theme.text,
							fontSize: { xs: "1.1rem", sm: "1.2rem", md: "1.6rem" },
						}}
					>
						{selectedItem?.name || "Select Variant"}
					</Typography>

					<Box
						sx={{
							flex: 1,
							maxHeight: { xs: "30vh", sm: "35vh", md: "40vh" },
							overflowY: "auto",
							mb: { xs: 1.5, sm: 2 },
							"&::-webkit-scrollbar": {
								width: { xs: "5px", sm: "6px" },
							},
							"&::-webkit-scrollbar-track": {
								background: darkMode
									? "rgba(255, 107, 53, 0.1)"
									: "rgba(213, 35, 0, 0.1)",
								borderRadius: "10px",
							},
							"&::-webkit-scrollbar-thumb": {
								background: theme.categoryActiveBg,
								borderRadius: "10px",
							},
						}}
					>
						{selectedItem?.variants.map((v) => (
							<Button
								key={v.size}
								fullWidth
								variant={
									selectedVariant?.size === v.size ? "contained" : "outlined"
								}
								sx={{
									mb: { xs: 1.5, sm: 2 },
									justifyContent: "space-between",
									py: { xs: 1.2, sm: 1.5, md: 2 },
									px: { xs: 2, sm: 2.5, md: 3 },
									fontSize: { xs: "0.85rem", sm: "0.95rem", md: "1.1rem" },
									fontWeight: 700,
									borderRadius: { xs: 2.5, sm: 3 },
									background:
										selectedVariant?.size === v.size
											? theme.categoryActiveBg
											: theme.categoryBg,
									color:
										selectedVariant?.size === v.size ? "white" : theme.text,
									border:
										selectedVariant?.size === v.size
											? "none"
											: `2px solid ${theme.primary}`,
									boxShadow:
										selectedVariant?.size === v.size
											? `0 6px 20px ${
													darkMode
														? "rgba(255, 107, 53, 0.4)"
														: "rgba(213, 35, 0, 0.4)"
											  }`
											: `0 2px 10px ${
													darkMode
														? "rgba(255, 107, 53, 0.1)"
														: "rgba(213, 35, 0, 0.1)"
											  }`,
									transition: "all 0.3s ease",
									"&:hover": {
										transform: "translateY(-2px) scale(1.02)",
										boxShadow: `0 8px 25px ${
											darkMode
												? "rgba(255, 107, 53, 0.5)"
												: "rgba(213, 35, 0, 0.5)"
										}`,
										background:
											selectedVariant?.size === v.size
												? darkMode
													? "linear-gradient(135deg, #e85a25 0%, #e07000 100%)"
													: "linear-gradient(135deg, #c01f00 0%, #e09513 100%)"
												: darkMode
												? "rgba(255, 107, 53, 0.2)"
												: "rgba(213, 35, 0, 0.2)",
									},
								}}
								onClick={() => !loader && setSelectedVariant(v)}
								disabled={!!loader}
							>
								<span>{v.size}</span>
								<span style={{ fontWeight: 800 }}>₹{v.price}</span>
							</Button>
						))}
					</Box>

					<Button
						fullWidth
						disabled={!selectedVariant || !!loader}
						variant="contained"
						onClick={confirmVariant}
						sx={{
							py: { xs: 1.2, sm: 1.5, md: 2 },
							fontWeight: 800,
							fontSize: { xs: "0.95rem", sm: "1rem", md: "1.2rem" },
							background: theme.categoryActiveBg,
							borderRadius: { xs: 2.5, sm: 3 },
							boxShadow: `0 6px 20px ${
								darkMode ? "rgba(255, 107, 53, 0.4)" : "rgba(213, 35, 0, 0.4)"
							}`,
							transition: "all 0.3s ease",
							textTransform: "uppercase",
							letterSpacing: { xs: "1px", sm: "1.5px" },
							"&:hover": {
								background: darkMode
									? "linear-gradient(135deg, #e85a25 0%, #e07000 100%)"
									: "linear-gradient(135deg, #c01f00 0%, #e09513 100%)",
								transform: "translateY(-2px) scale(1.02)",
								boxShadow: `0 8px 25px ${
									darkMode ? "rgba(255, 107, 53, 0.5)" : "rgba(213, 35, 0, 0.5)"
								}`,
							},
							"&:disabled": {
								background: darkMode
									? "rgba(255, 107, 53, 0.3)"
									: "rgba(213, 35, 0, 0.3)",
								color: "rgba(255, 255, 255, 0.5)",
							},
						}}
					>
						{loader === "ADD_TO_CART" ? "Adding…" : "Add to Cart"}
					</Button>
				</Box>
			</SwipeableDrawer>
		</>
	);
}

export default Menu;
