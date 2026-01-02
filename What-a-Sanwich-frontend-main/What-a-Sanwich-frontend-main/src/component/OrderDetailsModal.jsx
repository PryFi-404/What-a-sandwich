export default function OrderDetailsModal({ isOpen, order, onClose }) {
	if (!isOpen || !order) return null;

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center">
			<div className="bg-white p-6 rounded w-full max-w-md">
				<h3 className="text-lg font-semibold mb-4">Order #{order._id}</h3>

				<div className="space-y-2">
					{order.items.map((i, idx) => (
						<div key={idx} className="flex justify-between">
							<span>{i.itemId.name}</span>
							<span>x{i.quantity}</span>
						</div>
					))}
				</div>

				<p className="mt-4 text-sm">
					Placed on {new Date(order.createdAt).toDateString()}
				</p>

				<button
					onClick={onClose}
					className="mt-6 px-4 py-2 border rounded w-full"
				>
					Close
				</button>
			</div>
		</div>
	);
}
