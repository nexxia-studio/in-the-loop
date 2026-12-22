import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Seule table sans account_id : c'est elle que les autres désignent.
export const account = pgTable("account", {
  id: uuid("id").primaryKey().defaultRandom(),
  authUserId: text("auth_user_id").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
