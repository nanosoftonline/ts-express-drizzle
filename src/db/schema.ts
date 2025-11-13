import { pgTable, serial, text, boolean } from "drizzle-orm/pg-core";

export const roles = pgTable("roles", {
    id: serial("id").primaryKey(),
    name: text("name"),
    active: boolean("active"),
});
