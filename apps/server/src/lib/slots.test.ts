import { describe, expect, it } from "vitest";
import { generateStarts } from "./slots";
import { zonedToUtc } from "./time";

const t = (h: number, m = 0) => Date.UTC(2026, 0, 1, h, m);
const base = { dayStart: t(10), dayEnd: t(12), intervalMin: 30, durationMin: 60, busy: [], earliest: 0 };

describe("zonedToUtc", () => {
	it("converts Karachi time (UTC+5, no DST)", () => {
		expect(zonedToUtc("2026-12-21", "10:00", "Asia/Karachi").toISOString()).toBe("2026-12-21T05:00:00.000Z");
	});
	it("handles DST: New York is UTC-5 in winter and UTC-4 after DST starts", () => {
		expect(zonedToUtc("2026-03-01", "10:00", "America/New_York").toISOString()).toBe("2026-03-01T15:00:00.000Z");
		expect(zonedToUtc("2026-03-09", "10:00", "America/New_York").toISOString()).toBe("2026-03-09T14:00:00.000Z");
	});
});

describe("generateStarts", () => {
	it("only offers starts that finish by closing time", () => {
		expect(generateStarts(base)).toEqual([t(10), t(10, 30), t(11)]);
	});
	it("returns nothing when the service is longer than the day", () => {
		expect(generateStarts({ ...base, durationMin: 180 })).toEqual([]);
	});
	it("skips slots overlapping a booking but allows back-to-back", () => {
		const busy = [{ start: t(10), end: t(10, 30) }];
		expect(generateStarts({ ...base, busy })).toEqual([t(10, 30), t(11)]);
	});
	it("blocks a slot that overlaps the middle of a booking", () => {
		const busy = [{ start: t(10, 30), end: t(11, 30) }];
		expect(generateStarts({ ...base, busy })).toEqual([]);
	});
	it("skips times before the minimum notice", () => {
		expect(generateStarts({ ...base, earliest: t(10, 45) })).toEqual([t(11)]);
	});
});