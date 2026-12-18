export type Interval = { start: number; end: number };

export function generateStarts(opts: {
	dayStart: number;      // opening time (ms, UTC)
	dayEnd: number;        // closing time
	intervalMin: number;   // a booking can start every N minutes
	durationMin: number;   // service length
	busy: Interval[];      // this staff member's existing appointments
	earliest: number;      // now + minimum notice
}): number[] {
	const step = opts.intervalMin * 60_000;
	const duration = opts.durationMin * 60_000;
	const starts: number[] = [];

	// the service must finish by closing time
	for (let s = opts.dayStart; s + duration <= opts.dayEnd; s += step) {
		if (s < opts.earliest) continue;
		const e = s + duration;
		if (opts.busy.some((b) => s < b.end && e > b.start)) continue; // overlaps
		starts.push(s);
	}
	return starts;
}