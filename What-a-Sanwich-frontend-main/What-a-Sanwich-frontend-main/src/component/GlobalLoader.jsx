import { Backdrop, CircularProgress, Typography, Box } from "@mui/material";
import { useLoader } from "../context/LoaderContext";

export default function GlobalLoader() {
	const { loader } = useLoader();

	if (!loader) return null;

	return (
		<Backdrop
			open
			sx={{
				zIndex: (theme) => theme.zIndex.modal + 1,
				color: "#fff",
			}}
		>
			<Box sx={{ textAlign: "center" }}>
				<CircularProgress color="inherit" />
				<Typography sx={{ mt: 2, fontSize: 14 }}>
					{loader.replaceAll("_", " ")}...
				</Typography>
			</Box>
		</Backdrop>
	);
}
