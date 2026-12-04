import { relations } from "drizzle-orm";
import {
	pgTable,
	text,
	timestamp,
	boolean,
	index,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";



const id = () =>
	text("id")
		.primaryKey()
		.$defaultFn(() => nanoid());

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