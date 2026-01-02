import React, { useEffect, useState } from "react";
import api from "../api/api.jsx";
import {
	Box,
	Avatar,
	Button,
	Typography,
	Grid,
	TextField,
	Container,
	Card,
	CardContent,
	CardActions,
	Chip,
	IconButton,
} from "@mui/material";
import {
	CloudUpload as UploadIcon,
	Add as AddIcon,
	DeleteOutline as DeleteIcon,
	CheckCircle as ActiveIcon,
	Block as InactiveIcon,
	Person as PersonIcon,
} from "@mui/icons-material";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

export default function AdminProfileManager() {
	const [profiles, setProfiles] = useState([]);
	const [name, setName] = useState("");
	const [image, setImage] = useState(null);

	const { startLoading, stopLoading, loader } = useLoader();
	const { theme, darkMode } = useThemeContext();

	/* ---------------- LOAD PROFILES ---------------- */
	const loadProfiles = async () => {
		startLoading("FETCHING_PROFILES");
		try {
			const res = await api.post(
				"/admin/listAllProfiles",
				{},
				{ withCredentials: true }
			);
			setProfiles(res.data.profiles || []);
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	useEffect(() => {
		loadProfiles();
	}, []);

	/* ---------------- ADD AVATAR ---------------- */
	const addAvatar = async () => {
		startLoading("ADDING_AVATAR");
		try {
			const fd = new FormData();
			fd.append("name", name);
			fd.append("image", image);

			await api.post("/admin/addProfilePic", fd, {
				withCredentials: true,
			});

			setName("");
			setImage(null);
			await loadProfiles();
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- TOGGLE STATUS ---------------- */
	const toggleStatus = async (id) => {
		startLoading("UPDATING_AVATAR");
		try {
			await api.post(
				"/admin/toggleProfileStatus",
				{ profileId: id },
				{ withCredentials: true }
			);
			await loadProfiles();
		} catch (err) {
			console.error(err);
		} finally {
			stopLoading();
		}
	};

	/* ---------------- DELETE AVATAR ---------------- */
	const deleteAvatar = async (id) => {
		if (!window.confirm("Delete avatar permanently?")) return;

		startLoading("DELETING_AVATAR");
		try {
			await api.post(
				"/admin/deleteProfile",
				{ profileId: id },
				{ withCredentials: true }
			);
			await loadProfiles();
		} catch (err) {
			console.error(err);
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
						{["👤", "🖼️", "✨", "📸", "🎨", "🎭"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="lg" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
				{/* ---------------- HEADER ---------------- */}
				<Box sx={{ textAlign: "center", mb: 6 }}>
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
						Avatar Management
					</Typography>
					<Typography variant="h6" color={theme.text} sx={{ opacity: 0.8 }}>
						Add, remove, or toggle availability of user profile pictures.
					</Typography>
				</Box>

				{/* ---------------- ADD AVATAR SECTION ---------------- */}
				<Card
					sx={{
						mb: 6,
						p: 3,
						borderRadius: 4,
						background: theme.cardBg,
						backdropFilter: "blur(12px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
						}`,
						boxShadow: "0 8px 32px rgba(0,0,0,0.05)",
					}}
				>
					<Grid container spacing={2} alignItems="center">
						<Grid item xs={12} md={4}>
							<TextField
								fullWidth
								label="Avatar Name"
								variant="outlined"
								value={name}
								onChange={(e) => setName(e.target.value)}
								InputLabelProps={{ style: { color: theme.text } }}
								InputProps={{
									style: { color: theme.text, borderRadius: "12px" },
									sx: {
										bgcolor: darkMode ? "rgba(255,255,255,0.05)" : "white",
									},
								}}
							/>
						</Grid>

						<Grid item xs={12} md={4}>
							<Button
								variant="outlined"
								component="label"
								fullWidth
								startIcon={<UploadIcon />}
								sx={{
									height: "56px",
									borderRadius: "12px",
									color: theme.text,
									borderColor: theme.categoryBg,
									borderStyle: "dashed",
									borderWidth: "2px",
									"&:hover": {
										borderColor: theme.primary,
										bgcolor: "rgba(255, 107, 53, 0.05)",
									},
								}}
							>
								{image
									? image.name.substring(0, 20) +
									  (image.name.length > 20 ? "..." : "")
									: "Upload Image File"}
								<input
									type="file"
									hidden
									onChange={(e) => setImage(e.target.files[0])}
								/>
							</Button>
						</Grid>

						<Grid item xs={12} md={4}>
							<Button
								variant="contained"
								fullWidth
								startIcon={<AddIcon />}
								disabled={!image || !name || loader === "ADDING_AVATAR"}
								onClick={addAvatar}
								sx={{
									height: "56px",
									borderRadius: "12px",
									fontWeight: "bold",
									bgcolor: theme.primary,
									boxShadow: "0 4px 15px rgba(255, 107, 53, 0.4)",
								}}
							>
								{loader === "ADDING_AVATAR" ? "Uploading..." : "Add Avatar"}
							</Button>
						</Grid>
					</Grid>
				</Card>

				{/* ---------------- AVATAR GRID ---------------- */}
				<Grid container spacing={3}>
					{profiles.map((p) => (
						<Grid item xs={12} sm={6} md={4} lg={3} key={p._id}>
							<Card
								sx={{
									height: "100%",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									p: 2,
									borderRadius: 4,
									background: theme.cardBg,
									backdropFilter: "blur(12px)",
									border: `1px solid ${p.isActive ? "#4caf50" : "#ef5350"}`, // Green if active, Red if disabled
									boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
									transition: "all 0.3s ease",
									opacity: p.isActive ? 1 : 0.7,
									filter: p.isActive ? "none" : "grayscale(80%)",
									"&:hover": {
										transform: "translateY(-5px)",
										boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
										filter: "none",
										opacity: 1,
									},
								}}
							>
								<CardContent
									sx={{
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										width: "100%",
									}}
								>
									<Avatar
										src={p.pictureUrl}
										sx={{
											width: 100,
											height: 100,
											mb: 2,
											border: `4px solid ${theme.bg}`,
											boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
										}}
									/>

									<Typography
										variant="h6"
										fontWeight={700}
										color={theme.text}
										align="center"
										noWrap
										sx={{ width: "100%" }}
									>
										{p.name}
									</Typography>

									<Chip
										icon={p.isActive ? <ActiveIcon /> : <InactiveIcon />}
										label={p.isActive ? "Active" : "Disabled"}
										color={p.isActive ? "success" : "error"}
										size="small"
										variant={p.isActive ? "filled" : "outlined"}
										sx={{ mt: 1, fontWeight: "bold" }}
									/>
								</CardContent>

								<CardActions
									sx={{ width: "100%", justifyContent: "space-around", pt: 0 }}
								>
									<Button
										size="small"
										variant="outlined"
										color={p.isActive ? "warning" : "success"}
										disabled={loader === "UPDATING_AVATAR"}
										onClick={() => toggleStatus(p._id)}
										sx={{ borderRadius: "8px", fontWeight: "bold" }}
									>
										{p.isActive ? "Disable" : "Enable"}
									</Button>

									<IconButton
										color="error"
										disabled={loader === "DELETING_AVATAR"}
										onClick={() => deleteAvatar(p._id)}
									>
										<DeleteIcon />
									</IconButton>
								</CardActions>
							</Card>
						</Grid>
					))}
				</Grid>
			</Container>
		</Box>
	);
}
