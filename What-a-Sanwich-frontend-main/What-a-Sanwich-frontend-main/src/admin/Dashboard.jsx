import React, { useEffect, useState } from "react";
import {
	handleTodayStats,
	handleMonthlyStats,
	handleYearlyStats,
	handleRangeStats,
	handleDailyItemStats,
} from "../api/Stats.jsx";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

import {
	PieChart,
	Pie,
	Cell,
	LineChart,
	Line,
	XAxis,
	YAxis,
	Tooltip,
	ResponsiveContainer,
	Legend,
	BarChart,
	Bar,
	AreaChart,
	Area,
	CartesianGrid,
} from "recharts";

import {
	Box,
	Typography,
	Card,
	CardContent,
	Grid,
	Container,
	TextField,
	Button,
	Avatar,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	IconButton,
	useMediaQuery,
	useTheme,
} from "@mui/material";

import {
	AttachMoney as RevenueIcon,
	ShoppingCart as OrderIcon,
	Cancel as CancelIcon,
	Event as RangeIcon,
	TrendingUp as TrendingIcon,
	RestaurantMenu as MenuIcon,
	Close as CloseIcon,
	ListAlt as ListIcon, // Icon for the button
} from "@mui/icons-material";

const COLORS = ["#4ecdc4", "#ff6b6b", "#ffe66d", "#1a535c", "#9C27B0"];

const Dashboard = () => {
	const [today, setToday] = useState({});
	const [monthly, setMonthly] = useState({});
	const [yearly, setYearly] = useState([]);
	const [dailyItems, setDailyItems] = useState([]);
	const [rangeStats, setRangeStats] = useState(null);

	// Dialog State
	const [openDialog, setOpenDialog] = useState(false);

	const [rangeFrom, setRangeFrom] = useState("");
	const [rangeTo, setRangeTo] = useState("");

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	// For responsive dialog
	const muiTheme = useTheme();
	const fullScreen = useMediaQuery(muiTheme.breakpoints.down("md"));

	useEffect(() => {
		loadAll();
	}, []);

	/* ---------------- LOAD ALL DASHBOARD DATA ---------------- */
	const loadAll = async () => {
		startLoading("LOADING_DASHBOARD");
		try {
			await Promise.all([
				loadToday(),
				loadMonthly(),
				loadYearly(),
				loadDailyItems(),
			]);
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	const loadToday = async () => {
		const res = await handleTodayStats();
		setToday(res.data);
	};

	const loadMonthly = async () => {
		const res = await handleMonthlyStats();
		setMonthly(res.data);
	};

	const loadYearly = async () => {
		const res = await handleYearlyStats();
		setYearly(res.data.data);
	};

	const loadDailyItems = async () => {
		try {
			const res = await handleDailyItemStats();
			setDailyItems(res.data.data || []);
		} catch (error) {
			console.error("Failed to load daily items", error);
		}
	};

	/* ---------------- RANGE ---------------- */
	const loadRange = async () => {
		if (!rangeFrom || !rangeTo) return alert("Select both dates!");

		startLoading("LOADING_RANGE");
		try {
			const res = await handleRangeStats({ from: rangeFrom, to: rangeTo });
			setRangeStats(res.data);
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- DATA TRANSFORMS ---------------- */
	const todayOrderType = [
		{ name: "Dine-in", value: today.todayDinein || 0 },
		{ name: "Delivery", value: today.todayDelivery || 0 },
		{ name: "Takeaway", value: today.todayTakeaway || 0 },
	];

	const todayPayments = [
		{ name: "Cash", value: today.cashPayment || 0 },
		{ name: "UPI", value: today.upiPayment || 0 },
	];

	const monthlyOrderType = [
		{ name: "Dine-in", value: monthly.dineIn || 0 },
		{ name: "Delivery", value: monthly.delivery || 0 },
		{ name: "Takeaway", value: monthly.takeaway || 0 },
		{ name: "Cancelled", value: monthly.cancelled || 0 },
	];

	const rangePie = rangeStats
		? [
				{ name: "Dine-in", value: rangeStats.dineIn },
				{ name: "Delivery", value: rangeStats.delivery },
				{ name: "Takeaway", value: rangeStats.takeaway },
				{ name: "Cancelled", value: rangeStats.cancelled },
		  ]
		: [];

	const yearlyChart = yearly.map((m) => ({
		month: `M${m.month}`,
		orders: m.totalOrders,
		revenue: m.revenue,
		cancelled: m.cancelled,
	}));

	// Transform daily items for chart (Top 5 ONLY)
	const topSellingItems = dailyItems.slice(0, 5).map((item) => ({
		name:
			item.name.length > 10 ? item.name.substring(0, 10) + "..." : item.name,
		totalQuantity: item.totalQuantity,
		full_name: item.name,
	}));

	/* ---------------- RENDER HELPERS ---------------- */
	const StatCard = ({ title, value, icon, color }) => (
		<Card
			sx={{
				height: "100%",
				borderRadius: 4,
				background: theme.cardBg,
				backdropFilter: "blur(12px)",
				border: `1px solid ${
					darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)"
				}`,
				boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
				transition: "transform 0.2s",
				"&:hover": { transform: "translateY(-5px)" },
			}}
		>
			<CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
				<Avatar
					variant="rounded"
					sx={{
						bgcolor: `${color}20`,
						color: color,
						width: 56,
						height: 56,
						mr: 2,
						borderRadius: 3,
					}}
				>
					{icon}
				</Avatar>
				<Box>
					<Typography
						variant="subtitle2"
						color="text.secondary"
						fontWeight={600}
					>
						{title}
					</Typography>
					<Typography variant="h5" fontWeight={800} color={theme.text}>
						{value || 0}
					</Typography>
				</Box>
			</CardContent>
		</Card>
	);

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

			<Container maxWidth="xl" sx={{ pt: 4, pb: 8 }}>
				<Box sx={{ mb: 6, textAlign: "center" }}>
					<Typography
						variant="h3"
						fontWeight={900}
						sx={{
							background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
							backgroundClip: "text",
							WebkitTextFillColor: "transparent",
							mb: 1,
						}}
					>
						Dashboard Analytics
					</Typography>
					<Typography color={theme.text} sx={{ opacity: 0.7 }}>
						Real-time business insights and performance metrics
					</Typography>
				</Box>

				{/* ---------- TODAY ---------- */}
				<Typography
					variant="h5"
					fontWeight={700}
					color={theme.text}
					sx={{ mb: 3, display: "flex", alignItems: "center", gap: 1 }}
				>
					<TrendingIcon color="primary" /> Today's Overview
				</Typography>

				<Grid container spacing={3} sx={{ mb: 4 }}>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Total Orders"
							value={today.totalOrders}
							icon={<OrderIcon />}
							color="#4ecdc4"
						/>
					</Grid>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Revenue"
							value={`₹${today.todayTotal}`}
							icon={<RevenueIcon />}
							color="#ff6b6b"
						/>
					</Grid>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Cancelled"
							value={today.cancelledOrder}
							icon={<CancelIcon />}
							color="#ffe66d"
						/>
					</Grid>
				</Grid>

				<Grid container spacing={3} sx={{ mb: 6 }}>
					<Grid item xs={12} md={4}>
						<ChartWrapper title="Order Types (Today)">
							<PieWrap data={todayOrderType} />
						</ChartWrapper>
					</Grid>
					<Grid item xs={12} md={4}>
						<ChartWrapper title="Payment Methods">
							<PieWrap data={todayPayments} />
						</ChartWrapper>
					</Grid>
					<Grid item xs={12} md={4}>
						<ChartWrapper title="Quick Summary">
							<BarWrap
								data={[
									{ type: "Orders", value: today.totalOrders || 0 },
									{ type: "Revenue", value: today.todayTotal || 0 },
									{ type: "Cancelled", value: today.cancelledOrder || 0 },
								]}
							/>
						</ChartWrapper>
					</Grid>
				</Grid>

				{/* ---------- DAILY ITEM STATS SECTION ---------- */}
				{dailyItems.length > 0 && (
					<>
						<Typography
							variant="h5"
							fontWeight={700}
							color={theme.text}
							sx={{ mb: 3, display: "flex", alignItems: "center", gap: 1 }}
						>
							<MenuIcon sx={{ color: "#9C27B0" }} /> Daily Menu Performance
						</Typography>

						<Grid container spacing={3} sx={{ mb: 2 }}>
							<Grid item xs={12} md={5}>
								<ChartWrapper title="Top 5 Items (Qty)">
									<ResponsiveContainer width="100%" height="100%">
										<BarChart
											layout="vertical"
											data={topSellingItems}
											margin={{ left: 20 }}
										>
											<CartesianGrid
												strokeDasharray="3 3"
												horizontal={true}
												vertical={false}
												strokeOpacity={0.2}
											/>
											<XAxis type="number" hide />
											<YAxis
												dataKey="name"
												type="category"
												tick={{ fill: "#888", fontSize: 12 }}
												width={80}
											/>
											<Tooltip
												cursor={{ fill: "transparent" }}
												contentStyle={{ borderRadius: 8 }}
											/>
											<Bar
												dataKey="totalQuantity"
												fill="#9C27B0"
												radius={[0, 4, 4, 0]}
												barSize={20}
											/>
										</BarChart>
									</ResponsiveContainer>
								</ChartWrapper>
							</Grid>

							<Grid item xs={12} md={7}>
								<Card
									sx={{
										height: 340,
										borderRadius: 4,
										bgcolor: theme.cardBg,
										backdropFilter: "blur(12px)",
										boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
										border: `1px solid ${
											darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)"
										}`,
										overflow: "hidden",
										display: "flex",
										flexDirection: "column",
									}}
								>
									<CardContent sx={{ flex: 1, overflow: "auto", p: 0 }}>
										<TableContainer sx={{ maxHeight: 340 }}>
											<Table stickyHeader size="small">
												<TableHead>
													<TableRow>
														<TableCell
															sx={{
																bgcolor: theme.cardBg,
																color: theme.text,
																fontWeight: "bold",
															}}
														>
															Item Name
														</TableCell>
														<TableCell
															align="right"
															sx={{
																bgcolor: theme.cardBg,
																color: theme.text,
																fontWeight: "bold",
															}}
														>
															Rev
														</TableCell>
														<TableCell
															align="center"
															sx={{
																bgcolor: theme.cardBg,
																color: theme.text,
																fontWeight: "bold",
															}}
														>
															Dine
														</TableCell>
														<TableCell
															align="center"
															sx={{
																bgcolor: theme.cardBg,
																color: theme.text,
																fontWeight: "bold",
															}}
														>
															Del
														</TableCell>
														<TableCell
															align="center"
															sx={{
																bgcolor: theme.cardBg,
																color: theme.text,
																fontWeight: "bold",
															}}
														>
															Take
														</TableCell>
													</TableRow>
												</TableHead>
												<TableBody>
													{dailyItems.slice(0, 10).map((row, index) => (
														<TableRow
															key={index}
															sx={{
																"&:hover": { bgcolor: "rgba(0,0,0,0.02)" },
															}}
														>
															<TableCell
																component="th"
																scope="row"
																sx={{ color: theme.text }}
															>
																{row.name}
															</TableCell>
															<TableCell
																align="right"
																sx={{ color: "#4ecdc4", fontWeight: "bold" }}
															>
																₹{row.revenue}
															</TableCell>
															<TableCell
																align="center"
																sx={{ color: theme.text }}
															>
																{row.dineIn}
															</TableCell>
															<TableCell
																align="center"
																sx={{ color: theme.text }}
															>
																{row.delivery}
															</TableCell>
															<TableCell
																align="center"
																sx={{ color: theme.text }}
															>
																{row.takeaway}
															</TableCell>
														</TableRow>
													))}
												</TableBody>
											</Table>
										</TableContainer>
									</CardContent>
								</Card>
							</Grid>
						</Grid>

						{/* VIEW FULL REPORT BUTTON */}
						<Box sx={{ mb: 6, display: "flex", justifyContent: "flex-end" }}>
							<Button
								variant="contained"
								startIcon={<ListIcon />}
								onClick={() => setOpenDialog(true)}
								sx={{
									bgcolor: "#9C27B0",
									borderRadius: 3,
									px: 4,
									py: 1.5,
									fontWeight: "bold",
									"&:hover": { bgcolor: "#7B1FA2" },
								}}
							>
								View Full Daily Report
							</Button>
						</Box>
					</>
				)}

				{/* ---------- MONTHLY ---------- */}
				<Typography
					variant="h5"
					fontWeight={700}
					color={theme.text}
					sx={{ mb: 3, display: "flex", alignItems: "center", gap: 1 }}
				>
					<RangeIcon color="secondary" /> Monthly Performance
				</Typography>

				<Grid container spacing={3} sx={{ mb: 4 }}>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Monthly Orders"
							value={monthly.totalOrders}
							icon={<OrderIcon />}
							color="#1a535c"
						/>
					</Grid>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Monthly Revenue"
							value={`₹${monthly.totalRevenue}`}
							icon={<RevenueIcon />}
							color="#4ecdc4"
						/>
					</Grid>
					<Grid item xs={12} sm={4}>
						<StatCard
							title="Monthly Cancelled"
							value={monthly.cancelled}
							icon={<CancelIcon />}
							color="#ff6b6b"
						/>
					</Grid>
				</Grid>

				<Grid container spacing={3} sx={{ mb: 6 }}>
					<Grid item xs={12} md={6}>
						<ChartWrapper title="Monthly Distribution">
							<PieWrap data={monthlyOrderType} />
						</ChartWrapper>
					</Grid>
					<Grid item xs={12} md={6}>
						<ChartWrapper title="Revenue Trend">
							<LineWrap data={[monthly]} />
						</ChartWrapper>
					</Grid>
				</Grid>

				{/* ---------- YEARLY ---------- */}
				<Typography
					variant="h5"
					fontWeight={700}
					color={theme.text}
					sx={{ mb: 3 }}
				>
					Yearly Growth
				</Typography>

				<Box sx={{ mb: 6, height: 400 }}>
					<ChartWrapper title="Annual Orders vs Revenue" fullHeight>
						<LineFull data={yearlyChart} />
					</ChartWrapper>
				</Box>

				{/* ---------- RANGE ---------- */}
				<Typography
					variant="h5"
					fontWeight={700}
					color={theme.text}
					sx={{ mb: 3 }}
				>
					Custom Range Report
				</Typography>

				<Card
					sx={{
						p: 3,
						mb: 4,
						borderRadius: 4,
						bgcolor: theme.cardBg,
						backdropFilter: "blur(10px)",
					}}
				>
					<Box
						sx={{
							display: "flex",
							gap: 2,
							flexWrap: "wrap",
							alignItems: "center",
						}}
					>
						<TextField
							type="date"
							label="From"
							InputLabelProps={{ shrink: true }}
							value={rangeFrom}
							onChange={(e) => setRangeFrom(e.target.value)}
							sx={{
								bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
								borderRadius: 1,
							}}
						/>
						<TextField
							type="date"
							label="To"
							InputLabelProps={{ shrink: true }}
							value={rangeTo}
							onChange={(e) => setRangeTo(e.target.value)}
							sx={{
								bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
								borderRadius: 1,
							}}
						/>
						<Button
							variant="contained"
							size="large"
							onClick={loadRange}
							disabled={loader === "LOADING_RANGE"}
							sx={{ height: 56, px: 4, borderRadius: 2, fontWeight: "bold" }}
						>
							{loader === "LOADING_RANGE" ? "Generating..." : "Generate Report"}
						</Button>
					</Box>
				</Card>

				{rangeStats && (
					<>
						<Grid container spacing={3} sx={{ mb: 4 }}>
							<Grid item xs={12} sm={4}>
								<StatCard
									title="Range Orders"
									value={rangeStats.totalOrders}
									icon={<OrderIcon />}
									color="#4ecdc4"
								/>
							</Grid>
							<Grid item xs={12} sm={4}>
								<StatCard
									title="Range Revenue"
									value={`₹${rangeStats.totalRevenue}`}
									icon={<RevenueIcon />}
									color="#ff6b6b"
								/>
							</Grid>
							<Grid item xs={12} sm={4}>
								<StatCard
									title="Range Cancelled"
									value={rangeStats.cancelled}
									icon={<CancelIcon />}
									color="#ffe66d"
								/>
							</Grid>
						</Grid>

						<Box sx={{ height: 350 }}>
							<ChartWrapper title="Range Breakdown">
								<PieWrap data={rangePie} />
							</ChartWrapper>
						</Box>
					</>
				)}
			</Container>

			{/* ---------- DIALOG (FULL LIST) ---------- */}
			<Dialog
				open={openDialog}
				onClose={() => setOpenDialog(false)}
				fullScreen={fullScreen}
				maxWidth="md"
				fullWidth
				PaperProps={{
					style: {
						backgroundColor: theme.cardBg,
						backdropFilter: "blur(20px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
						}`,
						color: theme.text,
						borderRadius: 16,
					},
				}}
			>
				<DialogTitle
					sx={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						borderBottom: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
						}`,
					}}
				>
					<Typography variant="h6" fontWeight="bold">
						Full Daily Menu Report
					</Typography>
					<IconButton
						onClick={() => setOpenDialog(false)}
						sx={{ color: theme.text }}
					>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ mt: 2 }}>
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
										Item Name
									</TableCell>
									<TableCell sx={{ color: theme.text, fontWeight: "bold" }}>
										Category
									</TableCell>
									<TableCell
										align="center"
										sx={{ color: theme.text, fontWeight: "bold" }}
									>
										Qty
									</TableCell>
									<TableCell
										align="right"
										sx={{ color: theme.text, fontWeight: "bold" }}
									>
										Revenue
									</TableCell>
									<TableCell
										align="center"
										sx={{ color: theme.text, fontWeight: "bold" }}
									>
										Dine-in
									</TableCell>
									<TableCell
										align="center"
										sx={{ color: theme.text, fontWeight: "bold" }}
									>
										Delivery
									</TableCell>
									<TableCell
										align="center"
										sx={{ color: theme.text, fontWeight: "bold" }}
									>
										Takeaway
									</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{dailyItems.map((row, index) => (
									<TableRow
										key={index}
										sx={{ "&:hover": { bgcolor: "rgba(0,0,0,0.05)" } }}
									>
										<TableCell sx={{ color: theme.text }}>{row.name}</TableCell>
										<TableCell sx={{ color: theme.text, opacity: 0.7 }}>
											{row.category}
										</TableCell>
										<TableCell
											align="center"
											sx={{ color: theme.text, fontWeight: "bold" }}
										>
											{row.totalQuantity}
										</TableCell>
										<TableCell
											align="right"
											sx={{ color: "#4ecdc4", fontWeight: "bold" }}
										>
											₹{row.revenue}
										</TableCell>
										<TableCell align="center" sx={{ color: theme.text }}>
											{row.dineIn}
										</TableCell>
										<TableCell align="center" sx={{ color: theme.text }}>
											{row.delivery}
										</TableCell>
										<TableCell align="center" sx={{ color: theme.text }}>
											{row.takeaway}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>
				</DialogContent>
				<DialogActions sx={{ p: 2 }}>
					<Button
						onClick={() => setOpenDialog(false)}
						variant="outlined"
						color="inherit"
					>
						Close
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

// ---------------- CHART HELPERS ----------------

const ChartWrapper = ({ title, children, fullHeight }) => {
	const { theme, darkMode } = useThemeContext();
	return (
		<Card
			sx={{
				height: fullHeight ? "100%" : 340,
				borderRadius: 4,
				bgcolor: theme.cardBg,
				backdropFilter: "blur(12px)",
				boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
				border: `1px solid ${
					darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)"
				}`,
			}}
		>
			<CardContent
				sx={{ height: "100%", display: "flex", flexDirection: "column" }}
			>
				<Typography
					variant="h6"
					fontWeight={700}
					gutterBottom
					color={theme.text}
					sx={{ opacity: 0.9 }}
				>
					{title}
				</Typography>
				<Box sx={{ flexGrow: 1, minHeight: 0 }}>{children}</Box>
			</CardContent>
		</Card>
	);
};

const PieWrap = ({ data }) => (
	<ResponsiveContainer width="100%" height="100%">
		<PieChart>
			<Pie
				data={data}
				dataKey="value"
				nameKey="name"
				cx="50%"
				cy="50%"
				outerRadius={80}
				innerRadius={50} // Donut style
				paddingAngle={5}
			>
				{data.map((_, i) => (
					<Cell key={i} fill={COLORS[i % COLORS.length]} />
				))}
			</Pie>
			<Tooltip
				contentStyle={{
					borderRadius: 8,
					border: "none",
					boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
				}}
			/>
			<Legend verticalAlign="bottom" height={36} />
		</PieChart>
	</ResponsiveContainer>
);

const BarWrap = ({ data }) => (
	<ResponsiveContainer width="100%" height="100%">
		<BarChart data={data}>
			<CartesianGrid
				strokeDasharray="3 3"
				vertical={false}
				strokeOpacity={0.2}
			/>
			<XAxis
				dataKey="type"
				tick={{ fill: "#888" }}
				axisLine={false}
				tickLine={false}
			/>
			<Tooltip
				cursor={{ fill: "transparent" }}
				contentStyle={{ borderRadius: 8 }}
			/>
			<Bar dataKey="value" fill="#4ecdc4" radius={[8, 8, 0, 0]} />
		</BarChart>
	</ResponsiveContainer>
);

const LineWrap = ({ data }) => (
	<ResponsiveContainer width="100%" height="100%">
		<LineChart data={data}>
			<CartesianGrid
				strokeDasharray="3 3"
				vertical={false}
				strokeOpacity={0.2}
			/>
			<XAxis
				dataKey="month"
				tick={{ fill: "#888" }}
				axisLine={false}
				tickLine={false}
			/>
			<Tooltip contentStyle={{ borderRadius: 8 }} />
			<Line
				type="monotone"
				dataKey="totalRevenue"
				stroke="#ff6b6b"
				strokeWidth={3}
				dot={{ r: 4 }}
				activeDot={{ r: 6 }}
			/>
		</LineChart>
	</ResponsiveContainer>
);

const LineFull = ({ data }) => (
	<ResponsiveContainer width="100%" height="100%">
		<AreaChart data={data}>
			<defs>
				<linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
					<stop offset="5%" stopColor="#4ecdc4" stopOpacity={0.3} />
					<stop offset="95%" stopColor="#4ecdc4" stopOpacity={0} />
				</linearGradient>
			</defs>
			<CartesianGrid
				strokeDasharray="3 3"
				vertical={false}
				strokeOpacity={0.2}
			/>
			<XAxis
				dataKey="month"
				tick={{ fill: "#888" }}
				axisLine={false}
				tickLine={false}
			/>
			<YAxis tick={{ fill: "#888" }} axisLine={false} tickLine={false} />
			<Tooltip contentStyle={{ borderRadius: 8 }} />
			<Legend />
			<Area
				type="monotone"
				dataKey="revenue"
				stroke="#4ecdc4"
				fillOpacity={1}
				fill="url(#colorRevenue)"
				strokeWidth={3}
			/>
			<Line type="monotone" dataKey="orders" stroke="#ff6b6b" strokeWidth={3} />
			<Line
				type="monotone"
				dataKey="cancelled"
				stroke="#ffe66d"
				strokeWidth={3}
			/>
		</AreaChart>
	</ResponsiveContainer>
);

export default Dashboard;
