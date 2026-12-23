export { cn } from "cn"
export function formatDateTime(iso: string, timeZone: string) {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone,
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).format(new Date(iso));
}

// "2026-12-21": the calendar date of an instant in a given timezone
export function localDate(iso: string, timeZone: string) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(new Date(iso));
}

export const TIMEZONES = [
	"Asia/Karachi",
	"Asia/Dubai",
	"Asia/Riyadh",
	"Europe/London",
	"America/New_York",
	"America/Los_Angeles",
	"Australia/Sydney",
];
export const CURRENCIES = ["PKR", "USD", "GBP", "AED", "SAR", "EUR"];

export type SalonFormValues = {
	name: string;
	logo: string | null;
	logoFileId: string | null;
	description: string;
	address: string;
	phone: string;
	email: string;
	timezone: string;
	currency: string;
};

export type SalonFormProps = {
	defaultValues?: Partial<SalonFormValues>;
	salonId?: string;
	title?: string;
	description?: string;
	submitLabel?: string;
};