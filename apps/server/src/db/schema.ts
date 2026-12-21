import { UIMessage } from "ai";
import { relations } from "drizzle-orm";
import {
	pgTable,
	text,
	timestamp,
	boolean,
	index,
	pgEnum,
	integer,
	uniqueIndex,
	primaryKey,
	smallint,
	time,
	jsonb,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";



const id = () =>
	text("id")
		.primaryKey()
		.$defaultFn(() => nanoid());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const agentModeEnum = pgEnum("agent_mode", ["chat", "voice", "disabled"]);
export const appointmentStatusEnum = pgEnum("appointment_status", ["confirmed", "cancelled"]);

// 1. Salon (created from the dashboard)
export const salons = pgTable("salons", {
  id: id(),
  ownerClerkId: text("owner_clerk_id").notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  logo: text("logo"),
  logoFileId: text("logo_file_id"),   // NEW
  description: text("description"),                 // optional
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  timezone: text("timezone").notNull().default("Asia/Karachi"),
  currency: text("currency").notNull().default("PKR"),
  agentMode: agentModeEnum("agent_mode").notNull().default("disabled"), // chat OR voice OR disabled
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [
  index("salons_owner_idx").on(t.ownerClerkId),
  uniqueIndex("salons_slug_uq").on(t.slug),
]);

// 2. Staff members (image optional, specialty is what the agent tells customers)
export const staff = pgTable("staff", {
  id: id(),
  salonId: text("salon_id").notNull().references(() => salons.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  image: text("image"),
  imageFileId: text("image_file_id"),
  specialty: text("specialty"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
}, (t) => [index("staff_salon_idx").on(t.salonId)]);


// 3. Services with pricing
export const services = pgTable("services", {
  id: id(),
  salonId: text("salon_id").notNull().references(() => salons.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  priceMinor: integer("price_minor").notNull(),     // 150000 = PKR 1,500
  durationMin: integer("duration_min").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
}, (t) => [index("services_salon_idx").on(t.salonId)]);

// 4. Booking time slots: weekly schedule the owner sets, slots are generated from it
export const timeSlots = pgTable("time_slots", {
  id: id(),
  salonId: text("salon_id").notNull().references(() => salons.id, { onDelete: "cascade" }),
  dayOfWeek: smallint("day_of_week").notNull(),     // 0 = Sunday ... 6 = Saturday
  startTime: time("start_time").notNull(),          // 10:00
  endTime: time("end_time").notNull(),              // 19:00
  slotLengthMin: integer("slot_length_min").notNull().default(30),
}, (t) => [index("time_slots_salon_day_idx").on(t.salonId, t.dayOfWeek)]);

// 5. Appointments (what the agent books)
export const appointments = pgTable("appointments", {
  id: id(),
  salonId: text("salon_id").notNull().references(() => salons.id, { onDelete: "cascade" }),
  staffId: text("staff_id").notNull().references(() => staff.id),
  serviceId: text("service_id").references(() => services.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),    // collected by the agent
  customerPhone: text("customer_phone").notNull(),
  serviceName: text("service_name").notNull(),      // snapshot
  priceMinor: integer("price_minor").notNull(),     // snapshot
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),  // UTC
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  status: appointmentStatusEnum("status").notNull().default("confirmed"),
  idempotencyKey: text("idempotency_key").notNull(),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("appointments_idem_uq").on(t.salonId, t.idempotencyKey),
  index("appointments_salon_start_idx").on(t.salonId, t.startAt),
  index("appointments_staff_start_idx").on(t.staffId, t.startAt),
]);

// 6. Agent conversations (chat or voice) + progress of the booking
export const chatSessions = pgTable("chat_sessions", {
  id: id(),
  salonId: text("salon_id").notNull().references(() => salons.id, { onDelete: "cascade" }),
  channel: text("channel").notNull(),               // "chat" | "voice"
 messages: jsonb("messages").$type<UIMessage[]>().notNull().default([]),
  bookingDraft: jsonb("booking_draft").$type<BookingDraft>().notNull().default({}),
  createdAt: createdAt(),
}, (t) => [index("chat_sessions_salon_idx").on(t.salonId, t.createdAt)]);

export type BookingDraft = {
  serviceId?: string;
  staffId?: string | "any";
  date?: string;
  customerName?: string;
  customerPhone?: string;
  failedLookups?: number; // wrong phone/code attempts, used by the reschedule flow

};

//-----------------------------------------------------------------------------//
export const todos = pgTable(
	"todos",
	{
		id: id(),

		userId: text("user_id").notNull(),
		title: text("title").notNull(),
		done: boolean("done").default(false),
		dueDate: timestamp("due_date"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(t) => [index("todos_user_idx").on(t.userId)],
);