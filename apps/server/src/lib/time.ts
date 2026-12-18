function tzOffsetMs(utcMs: number, tz: string) {
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-US", {
			timeZone: tz,
			hourCycle: "h23",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		})
			.formatToParts(new Date(utcMs))
			.map((p) => [p.type, p.value]),
	);
	const asUtc = Date.UTC(
		+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second,
	);
	return asUtc - utcMs;
}

// "2026-12-21" + "10:00" in "Asia/Karachi" -> the matching UTC instant (DST-safe)
export function zonedToUtc(date: string, time: string, tz: string) {
	const [y, m, d] = date.split("-").map(Number);
	const [hh, mm] = time.split(":").map(Number);
	const guess = Date.UTC(y, m - 1, d, hh, mm);
	let utc = guess - tzOffsetMs(guess, tz);
	utc = guess - tzOffsetMs(utc, tz); // second pass fixes DST edges
	return new Date(utc);
}

// 0 = Sunday ... 6 = Saturday, for a calendar date like "2026-12-21"
export function dayOfWeekOf(date: string) {
	const [y, m, d] = date.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// "10:30" in the salon's timezone, for showing to customers and the AI
export function formatLocalTime(date: Date, tz: string) {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: tz,
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).format(date);
}

// the calendar date ("2026-12-21") of an instant, in the salon's timezone
export function localDateOf(date: Date, tz: string) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: tz,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(date);
}