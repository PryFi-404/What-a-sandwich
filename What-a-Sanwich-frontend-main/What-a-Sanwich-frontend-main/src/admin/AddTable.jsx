import React, { useEffect, useState } from "react";
import {
	Switch,
	Button,
	Card,
	CardContent,
	Typography,
	CardActions,
	Grid,
	Container,
	Box,
	IconButton,
	Chip,
	Tooltip,
} from "@mui/material";
import {
	handleaddtable,
	handlealisttable,
	handledisabletable,
	handleenabletable,
	handleremovetable,
} from "../api/Table.jsx";
import { useNavigate } from "react-router-dom";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";
import {
	Add as AddIcon,
	DeleteOutline as DeleteIcon,
	TableRestaurant as TableIcon,
	Block as BlockIcon,
	CheckCircle as ActiveIcon,
} from "@mui/icons-material";

function AddTable() {
	const [table, setTable] = useState([]);
	const navigate = useNavigate();
	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- FETCH TABLES ---------------- */
	const fetchTable = async () => {
		startLoading("FETCHING_TABLES");
		try {
			let res = await handlealisttable();
			setTable(res.tables);
			console.log(res.tables);
		} catch (error) {
			console.log(error);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- ADD TABLE ---------------- */
	const handleAddTable = async () => {
		startLoading("ADDING_TABLE");
		try {
			let res = await handleaddtable();
			await fetchTable();
			console.log(res.table);
		} catch (error) {
			console.log(error);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- ENABLE / DISABLE TABLE ---------------- */
	const handleactiveTable = async (tableNumber, isDisabled) => {
		startLoading("UPDATING_TABLE");
		try {
			if (isDisabled) {
				let res = await handleenabletable(tableNumber);
				console.log(res.table);
			} else {
				let res = await handledisabletable(tableNumber);
				console.log(res.table);
			}
			await fetchTable();
		} catch (error) {
			console.log(error);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- REMOVE TABLE ---------------- */
	const handleRemoveTable = async (tableNumber) => {
		startLoading("REMOVING_TABLE");
		try {
			let res = await handleremovetable(tableNumber);
			await fetchTable();
			console.log(res.table);
		} catch (error) {
			console.log(error);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- NAVIGATION ---------------- */
	const handleClick = (tableNumber) => {
		console.log("OPEN ORDER FOR TABLE:", tableNumber);
		navigate(`/admin/table/${tableNumber}`);
	};

	const handleClick2 = () => {
		console.log("SORRY, THIS TABLE IS DISABLED!");
	};

	useEffect(() => {
		fetchTable();
	}, []);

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

			{/* ---------------- FLOATING ELEMENTS (Requested Opacity) ---------------- */}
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
							opacity: darkMode ? 0.1 : 0.05, // Matches Menu Page Opacity
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{["🪑", "🍽️", "🍷", "🕯️", "🥗", "🥘"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="xl" sx={{ pt: { xs: 4, md: 6 }, pb: 10 }}>
				{/* ---------------- HEADER ---------------- */}
				<Box
					sx={{
						mb: 5,
						textAlign: "center",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
					}}
				>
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
						Table Management
					</Typography>
					<Typography color={theme.text} fontWeight={600} sx={{ opacity: 0.8 }}>
						Manage seating, enable/disable tables, or take orders.
					</Typography>
				</Box>

				{/* ---------------- GRID LAYOUT ---------------- */}
				<Grid container spacing={3}>
					{table.map((t) => (
						<Grid item xs={12} sm={6} md={4} lg={3} key={t._id}>
							<Card
								sx={{
									height: "100%",
									display: "flex",
									flexDirection: "column",
									borderRadius: 4,
									background: theme.cardBg,
									backdropFilter: "blur(12px)",
									transition: "all 0.3s ease",
									// Logic Visuals based on Disabled State
									opacity: t.isDisabled ? 0.7 : 1,
									filter: t.isDisabled ? "grayscale(100%)" : "none",
									border: t.isDisabled
										? "2px solid #ef5350" // Red for disabled
										: "2px solid #66bb6a", // Green for enabled
									boxShadow: t.isDisabled
										? "none"
										: "0 8px 24px rgba(0,0,0,0.1)",
									"&:hover": {
										transform: t.isDisabled ? "none" : "translateY(-5px)",
										boxShadow: t.isDisabled
											? "none"
											: "0 12px 30px rgba(0,0,0,0.2)",
									},
								}}
							>
								<CardContent
									sx={{ flexGrow: 1, textAlign: "center", cursor: "pointer" }}
									onClick={() =>
										t.isDisabled ? handleClick2() : handleClick(t.tableNumber)
									}
								>
									<Box sx={{ mb: 2 }}>
										<TableIcon
											sx={{
												fontSize: 60,
												color: t.isDisabled ? "gray" : theme.primary,
											}}
										/>
									</Box>

									<Typography
										gutterBottom
										variant="h5"
										component="div"
										fontWeight={800}
										color={theme.text}
									>
										Table {t.tableNumber}
									</Typography>

									<Chip
										icon={t.isDisabled ? <BlockIcon /> : <ActiveIcon />}
										label={t.isDisabled ? "Disabled" : "Active"}
										color={t.isDisabled ? "error" : "success"}
										variant={t.isDisabled ? "outlined" : "filled"}
										size="small"
										sx={{ fontWeight: "bold" }}
									/>
								</CardContent>

								<CardActions
									sx={{
										justifyContent: "space-between",
										px: 2,
										pb: 2,
										bgcolor: darkMode ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.03)",
									}}
								>
									<Tooltip
										title={t.isDisabled ? "Enable Table" : "Disable Table"}
									>
										<Switch
											color="success"
											checked={!t.isDisabled}
											disabled={loader === "UPDATING_TABLE"}
											onChange={() =>
												handleactiveTable(t.tableNumber, t.isDisabled)
											}
										/>
									</Tooltip>

									<Tooltip title="Remove Table Permanently">
										<Button
											size="small"
											color="error"
											variant="text"
											startIcon={<DeleteIcon />}
											disabled={loader === "REMOVING_TABLE"}
											onClick={() => handleRemoveTable(t.tableNumber)}
											sx={{ fontWeight: "bold" }}
										>
											{loader === "REMOVING_TABLE" ? "..." : "Remove"}
										</Button>
									</Tooltip>
								</CardActions>
							</Card>
						</Grid>
					))}

					{/* ---------------- ADD TABLE CARD (Visual consistency) ---------------- */}
					<Grid item xs={12} sm={6} md={4} lg={3}>
						<Card
							onClick={handleAddTable}
							sx={{
								height: "100%",
								minHeight: 200,
								display: "flex",
								flexDirection: "column",
								justifyContent: "center",
								alignItems: "center",
								borderRadius: 4,
								border: `3px dashed ${theme.text}`,
								background: "transparent",
								cursor: loader === "ADDING_TABLE" ? "wait" : "pointer",
								opacity: 0.6,
								transition: "0.3s",
								"&:hover": {
									opacity: 1,
									background: darkMode
										? "rgba(255,255,255,0.05)"
										: "rgba(0,0,0,0.05)",
									borderColor: theme.primary,
								},
							}}
						>
							{loader === "ADDING_TABLE" ? (
								<Typography variant="h6" color={theme.text}>
									Creating...
								</Typography>
							) : (
								<>
									<AddIcon sx={{ fontSize: 60, color: theme.text, mb: 1 }} />
									<Typography variant="h6" fontWeight={700} color={theme.text}>
										Add New Table
									</Typography>
								</>
							)}
						</Card>
					</Grid>
				</Grid>
			</Container>
		</Box>
	);
}

export default AddTable;
