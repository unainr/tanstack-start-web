// 150000 + "PKR" -> "PKR 1,500"
export function formatPrice(priceMinor: number, currency: string) {
	return new Intl.NumberFormat("en", {
		style: "currency",
		currency,
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	}).format(priceMinor / 100);
}

// 90 -> "1h 30m", 45 -> "45 min"
export function formatDuration(min: number) {
	if (min < 60) return `${min} min`;
	const h = Math.floor(min / 60);
	const m = min % 60;
	return m ? `${h}h ${m}m` : `${h}h`;
}