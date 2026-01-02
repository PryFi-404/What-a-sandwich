import React, { useEffect, useState, useRef } from "react";
import api from "../api/api.jsx";
import {
	Box,
	Typography,
	Button,
	Container,
	Card,
	CardMedia,
	CardContent,
	Avatar,
	IconButton,
	Skeleton,
	SwipeableDrawer,
} from "@mui/material";
import {
	ArrowForward as ArrowForwardIcon,
	LocalFireDepartment as HotIcon,
	Category as CategoryIcon,
	Add as AddIcon,
} from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { add, calculateTotals } from "../slices/cartSlice";
import { setTableNumber } from "../slices/tableSlice";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

// 🔴 YOUR 4 IMAGES + 1 EXTRA SANDWICH FOR VARIETY
const HERO_IMAGES = [
	"https://healthnewshub.org/wp-content/uploads/2024/03/Fast-Food-Restaurants.jpg",
	"https://pentagonfoodgroup.co.uk/blog/wp-content/uploads/2022/07/fast-food.jpg",
	"https://cdn.i.haymarketmedia.asia/?n=campaign-india%2Fcontent%2Ffastfood.jpg&h=570&w=855&q=100&v=20250320&c=1",
	"https://gumlet.assettype.com/down-to-earth%2Fimport%2Flibrary%2Flarge%2F2019-03-05%2F0.89399200_1551782137_fast1.jpg?w=480&auto=format%2Ccompress&fit=max",
	// "https://images.unsplash.com/photo-1553909489-cd47e3b4430f?q=80&w=1996&auto=format&fit=crop",
];

function Home() {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [searchParams] = useSearchParams();
	const { darkMode, theme } = useThemeContext();
	const { startLoading, stopLoading, loader } = useLoader();

	/* ---------------- TABLE HANDLING ---------------- */
	const tableFromQR = searchParams.get("table");
	const tableNumber = useSelector((state) => state.table?.tableNumber || "");

	useEffect(() => {
		if (tableFromQR && tableFromQR !== tableNumber) {
			dispatch(setTableNumber(tableFromQR));
		}
	}, [tableFromQR, tableNumber, dispatch]);

	/* ---------------- STATE ---------------- */
	const [categories, setCategories] = useState([]);
	const [featured, setFeatured] = useState([]);

	/* ---------------- SLIDER LOGIC (SMOOTH CAROUSEL) ---------------- */
	// We add the first image to the end to create the seamless loop illusion
	const extendedImages = [...HERO_IMAGES, HERO_IMAGES[0]];
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isTransitioning, setIsTransitioning] = useState(true);
	const slideInterval = useRef(null);

	const startSlider = () => {
		slideInterval.current = setInterval(() => {
			setCurrentIndex((prev) => prev + 1);
			setIsTransitioning(true);
		}, 4000); // Wait 4 seconds before sliding
	};

	useEffect(() => {
		startSlider();
		return () => clearInterval(slideInterval.current);
	}, []);

	// Handle the "Snap Back" instantly when hitting the clone
	useEffect(() => {
		if (currentIndex === HERO_IMAGES.length) {
			// We are on the clone (visual match of slide 0)
			// Wait for the slide animation to finish (1500ms), then snap back
			const timeout = setTimeout(() => {
				setIsTransitioning(false); // Disable animation
				setCurrentIndex(0); // Snap to real 0
			}, 1500); // Matches the CSS transition duration

			return () => clearTimeout(timeout);
		}
	}, [currentIndex]);

	// Drawer State for Variants
	const [showDrawer, setShowDrawer] = useState(false);
	const [selectedItem, setSelectedItem] = useState(null);
	const [selectedVariant, setSelectedVariant] = useState(null);

	/* ---------------- LOAD DATA ---------------- */
	const loadData = async () => {
		startLoading("FETCHING_HOME");
		try {
			const [catRes, featRes] = await Promise.all([
				api.post("/users/getAllCategories"),
				api.get("/users/featured-menu"),
			]);
			setCategories((catRes.data.categories || []).filter((c) => c.isActive));
			setFeatured(featRes.data.menu || []);
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	useEffect(() => {
		loadData();
	}, []);

	/* ---------------- ADD TO CART LOGIC ---------------- */
	const handleAddToCart = (item) => {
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
				console.error(err);
			} finally {
				stopLoading();
			}
		} else {
			setShowDrawer(true);
		}
	};

	const confirmVariant = () => {
		if (!selectedItem || !selectedVariant) return;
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
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	// LOW OPACITY SCROLLBAR STYLE
	const scrollContainerStyle = {
		display: "flex",
		gap: 3,
		overflowX: "auto",
		pb: 2,
		px: 1,
		"&::-webkit-scrollbar": {
			height: "5px",
		},
		"&::-webkit-scrollbar-thumb": {
			background: darkMode ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",
			borderRadius: "10px",
		},
		"&::-webkit-scrollbar-track": {
			background: "transparent",
		},
	};

	return (
		<Box sx={{ minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
			{/* ---------------- BACKGROUND ANIMATION LAYER ---------------- */}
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

			{/* Floating Food Emojis */}
			<Box
				sx={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
			>
				{[...Array(12)].map((_, i) => (
					<Box
						key={`floater-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "24px", md: "45px" },
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `float ${12 + Math.random() * 10}s linear infinite`,
							opacity: darkMode ? 0.15 : 0.1,
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{["🥪", "🍝", "🍵", "🍔", "🍕", "🥤"][i % 6]}
					</Box>
				))}
			</Box>

			{/* ---------------- HERO SECTION ---------------- */}
			<Box
				sx={{
					position: "relative",
					height: { xs: "60vh", md: "70vh" },
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					overflow: "hidden",
					mb: 6,
				}}
			>
				{/* 🔴 CAROUSEL SLIDER */}
				<Box
					sx={{
						position: "absolute",
						top: 0,
						left: 0,
						height: "100%",
						display: "flex",
						width: `${extendedImages.length * 100}%`, // Width matches number of images
						transform: `translateX(-${
							(currentIndex * 100) / extendedImages.length
						}%)`,
						// 1.5s Ease-In-Out for that premium smooth slide feeling
						transition: isTransitioning
							? "transform 1.5s cubic-bezier(0.4, 0, 0.2, 1)"
							: "none",
						zIndex: -1,
					}}
				>
					{extendedImages.map((img, index) => (
						<Box
							key={index}
							sx={{
								width: `${100 / extendedImages.length}%`,
								height: "100%",
								backgroundImage: `url(${img})`,
								backgroundSize: "cover",
								backgroundPosition: "center",
							}}
						/>
					))}
				</Box>

				{/* Dark Overlay */}
				<Box
					sx={{
						position: "absolute",
						inset: 0,
						background: "rgba(0,0,0,0.5)",
						zIndex: 0,
					}}
				/>

				{/* Content */}
				<Container
					maxWidth="xl"
					sx={{ position: "relative", zIndex: 1, textAlign: "center", mt: 8 }}
				>
					<Box
						sx={{
							animation: "fadeInUp 0.8s ease-out",
							"@keyframes fadeInUp": {
								"0%": { opacity: 0, transform: "translateY(20px)" },
								"100%": { opacity: 1, transform: "translateY(0)" },
							},
						}}
					>
						<Typography
							variant="h2"
							sx={{
								fontWeight: 900,
								fontSize: { xs: "3rem", sm: "4.5rem", md: "6rem" },
								lineHeight: 1.1,
								color: "#fff",
								textTransform: "uppercase",
								mb: 2,
								textShadow: "0 4px 20px rgba(0,0,0,0.6)",
							}}
						>
							Delicious <br /> Food Awaits
						</Typography>

						<Typography
							sx={{
								color: "#eee",
								fontSize: { xs: "1.1rem", md: "1.4rem" },
								fontWeight: 600,
								mb: 5,
								maxWidth: "800px",
								mx: "auto",
								textShadow: "0 2px 10px rgba(0,0,0,0.8)",
							}}
						>
							{tableNumber
								? `Ready to serve you at Table #${tableNumber}.`
								: "Sandwiches, Pasta, Tea & More. Served Fresh."}
						</Typography>

						<Button
							variant="contained"
							size="large"
							onClick={() => navigate("/menu")}
							endIcon={<ArrowForwardIcon />}
							sx={{
								borderRadius: "50px",
								px: 6,
								py: 1.8,
								fontSize: "1.2rem",
								fontWeight: 800,
								background: theme.primary,
								boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
								border: "2px solid rgba(255,255,255,0.2)",
								backdropFilter: "blur(5px)",
								"&:hover": {
									transform: "translateY(-5px) scale(1.05)",
									background: theme.primary,
									boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
								},
							}}
						>
							Order Now
						</Button>
					</Box>
				</Container>
			</Box>

			<Container maxWidth="xl" sx={{ pb: 10 }}>
				{/* ---------------- CATEGORIES SECTION ---------------- */}
				<Box sx={{ mb: 8 }}>
					<Box
						sx={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							mb: 3,
						}}
					>
						<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
							<CategoryIcon sx={{ color: theme.primary, fontSize: 30 }} />
							<Typography
								variant="h5"
								fontWeight={800}
								color={theme.text}
								sx={{ textTransform: "uppercase", letterSpacing: "1px" }}
							>
								Explore Menu
							</Typography>
						</Box>
						<Button
							onClick={() => navigate("/menu")}
							sx={{ color: theme.primary, fontWeight: 700 }}
							endIcon={<ArrowForwardIcon fontSize="small" />}
						>
							View All
						</Button>
					</Box>

					{/* SCROLL CONTAINER */}
					<Box sx={scrollContainerStyle}>
						{categories.length === 0
							? [...Array(5)].map((_, i) => (
									<Skeleton
										key={i}
										variant="rounded"
										height={140}
										width={130}
										sx={{ borderRadius: 3, flexShrink: 0 }}
									/>
							  ))
							: categories.map((c, index) => (
									<Box
										key={c._id}
										onClick={() => navigate(`/menu?category=${c.name}`)}
										sx={{
											cursor: "pointer",
											textAlign: "center",
											p: 2,
											minWidth: { xs: 110, md: 140 },
											background: theme.cardBg,
											backdropFilter: "blur(10px)",
											borderRadius: 3,
											border: `1px solid ${
												darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"
											}`,
											transition: "all 0.3s ease",
											animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
											"&:hover": {
												transform: "translateY(-5px)",
												boxShadow: `0 10px 25px ${
													darkMode
														? "rgba(255,107,53,0.3)"
														: "rgba(213,35,0,0.2)"
												}`,
												borderColor: theme.primary,
											},
										}}
									>
										<Avatar
											src={c.image?.url || c.image}
											alt={c.name}
											sx={{
												width: { xs: 60, md: 80 },
												height: { xs: 60, md: 80 },
												margin: "0 auto",
												mb: 1.5,
												border: `2px solid ${theme.primary}`,
												background: theme.cardBg,
											}}
										/>
										<Typography
											variant="body1"
											fontWeight={700}
											color={theme.text}
											noWrap
										>
											{c.name}
										</Typography>
									</Box>
							  ))}
					</Box>
				</Box>

				{/* ---------------- TODAY'S BEST ---------------- */}
				<Box sx={{ mb: 4 }}>
					<Box
						sx={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							mb: 3,
						}}
					>
						<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
							<HotIcon
								sx={{
									color: "error.main",
									fontSize: 30,
									animation: "pulse 1.5s infinite",
								}}
							/>
							<Typography
								variant="h5"
								fontWeight={800}
								color={theme.text}
								sx={{ textTransform: "uppercase", letterSpacing: "1px" }}
							>
								Today's Best
							</Typography>
						</Box>
						<Button
							onClick={() => navigate("/menu")}
							sx={{ color: theme.primary, fontWeight: 700 }}
							endIcon={<ArrowForwardIcon fontSize="small" />}
						>
							View All
						</Button>
					</Box>

					{/* SCROLL CONTAINER */}
					<Box sx={scrollContainerStyle}>
						{featured.length === 0
							? [...Array(4)].map((_, i) => (
									<Skeleton
										key={i}
										variant="rounded"
										height={220}
										width={260}
										sx={{ borderRadius: 3, flexShrink: 0 }}
									/>
							  ))
							: featured.map((item, index) => (
									<Card
										key={item._id}
										sx={{
											minWidth: { xs: 260, md: 300 },
											maxWidth: { xs: 260, md: 300 },
											background: theme.cardBg,
											backdropFilter: "blur(12px)",
											borderRadius: 4,
											overflow: "hidden",
											position: "relative",
											border: `1px solid ${
												darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"
											}`,
											transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
											animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
											flexShrink: 0,
											"@keyframes fadeInUp": {
												"0%": { opacity: 0, transform: "translateY(30px)" },
												"100%": { opacity: 1, transform: "translateY(0)" },
											},
											"&:hover": {
												transform: "translateY(-10px)",
												boxShadow: `0 15px 30px ${
													darkMode
														? "rgba(255,107,53,0.3)"
														: "rgba(213,35,0,0.2)"
												}`,
												"& .card-img": { transform: "scale(1.1)" },
											},
										}}
									>
										{/* Image */}
										<Box
											sx={{
												height: 180,
												overflow: "hidden",
												position: "relative",
											}}
										>
											<CardMedia
												component="img"
												image={item.image}
												alt={item.name}
												className="card-img"
												sx={{
													height: "100%",
													width: "100%",
													objectFit: "cover",
													transition: "transform 0.5s ease",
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
														"linear-gradient(to top, rgba(0,0,0,0.6), transparent)",
												}}
											/>
										</Box>

										<CardContent sx={{ p: 2, pb: "16px !important" }}>
											<Typography
												variant="h6"
												fontWeight={700}
												color={theme.text}
												noWrap
												sx={{ mb: 0.5 }}
											>
												{item.name}
											</Typography>
											<Typography
												variant="body2"
												color={theme.text}
												sx={{
													opacity: 0.7,
													mb: 2,
													height: "40px",
													overflow: "hidden",
													display: "-webkit-box",
													WebkitLineClamp: 2,
													WebkitBoxOrient: "vertical",
												}}
											>
												{item.description ||
													"Fresh and delicious, made just for you."}
											</Typography>

											<Box
												sx={{
													display: "flex",
													justifyContent: "space-between",
													alignItems: "center",
												}}
											>
												<Typography
													variant="h6"
													fontWeight={800}
													sx={{ color: theme.primary }}
												>
													₹ {item.variants?.[0]?.price}
												</Typography>

												{/* ADD BUTTON */}
												<IconButton
													onClick={() => handleAddToCart(item)}
													sx={{
														background: theme.primary,
														color: "#fff",
														boxShadow: `0 4px 10px ${
															darkMode
																? "rgba(255,107,53,0.4)"
																: "rgba(213,35,0,0.3)"
														}`,
														"&:hover": {
															background: theme.primary,
															transform: "scale(1.1)",
														},
													}}
												>
													<AddIcon />
												</IconButton>
											</Box>
										</CardContent>
									</Card>
							  ))}
					</Box>
				</Box>
			</Container>

			{/* VARIANT DRAWER */}
			<SwipeableDrawer
				anchor="bottom"
				open={showDrawer}
				onClose={() => setShowDrawer(false)}
				onOpen={() => {}}
				sx={{
					"& .MuiDrawer-paper": {
						borderTopLeftRadius: 24,
						borderTopRightRadius: 24,
						background: darkMode
							? "linear-gradient(to bottom, #1a2332 0%, #0f3460 100%)"
							: "linear-gradient(to bottom, #fff5e6 0%, #ffe8cc 100%)",
						boxShadow: `0 -10px 40px ${
							darkMode ? "rgba(255, 107, 53, 0.3)" : "rgba(213, 35, 0, 0.3)"
						}`,
						p: 3,
					},
				}}
			>
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					<Box
						sx={{
							width: 50,
							height: 5,
							bgcolor: theme.primary,
							borderRadius: 10,
							mx: "auto",
							opacity: 0.5,
						}}
					/>

					<Typography
						variant="h5"
						fontWeight={800}
						textAlign="center"
						color={theme.text}
					>
						{selectedItem?.name}
					</Typography>

					<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
						{selectedItem?.variants.map((v) => (
							<Button
								key={v.size}
								fullWidth
								onClick={() => setSelectedVariant(v)}
								sx={{
									justifyContent: "space-between",
									p: 2,
									borderRadius: 3,
									border: `2px solid ${
										selectedVariant?.size === v.size
											? theme.primary
											: "transparent"
									}`,
									background:
										selectedVariant?.size === v.size
											? darkMode
												? "rgba(255,107,53,0.2)"
												: "rgba(213,35,0,0.1)"
											: theme.cardBg,
									color: theme.text,
								}}
							>
								<Typography fontWeight={700}>{v.size}</Typography>
								<Typography fontWeight={700}>₹{v.price}</Typography>
							</Button>
						))}
					</Box>

					<Button
						fullWidth
						variant="contained"
						size="large"
						disabled={!selectedVariant || !!loader}
						onClick={confirmVariant}
						sx={{
							borderRadius: 3,
							fontWeight: 800,
							background: theme.primary,
							py: 1.5,
						}}
					>
						{loader ? "Adding..." : "Add to Cart"}
					</Button>
				</Box>
			</SwipeableDrawer>
		</Box>
	);
}

export default Home;
