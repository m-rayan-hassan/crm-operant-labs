import { pgTable, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';

// ─── Users (Auth) ────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// One row per issued refresh token. Rotation + reuse-detection live on this table.
export const refreshTokens = pgTable('refresh_tokens', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(), // sha256 of the raw token — raw value never stored
  familyId: text('family_id').notNull(),            // shared by a token and everything it rotates into
  revoked: boolean('revoked').notNull().default(false),
  replacedBy: text('replaced_by'),                  // id of the token this one was rotated into
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  userAgent: text('user_agent'),
  ip: text('ip'),
});

// ─── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  refreshTokens: many(refreshTokens),
}));

export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, { fields: [refreshTokens.userId], references: [users.id] }),
}));

// ─── Companies ──────────────────────────────────────────────────────────────

export const companies = pgTable('companies', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  country: text('country'),
  aiReadiness: integer('ai_readiness'),
  relationship: text('relationship'),
  priority: text('priority'),
  risk: text('risk'),
  owner: text('owner'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ─── Contacts ───────────────────────────────────────────────────────────────

export const contacts = pgTable('contacts', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  companyId: text('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  authority: text('authority'),
  relationship: text('relationship'),
  lastContact: timestamp('last_contact'),
  nextFollowUp: timestamp('next_follow_up'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ─── Deals ──────────────────────────────────────────────────────────────────

export const deals = pgTable('deals', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  companyId: text('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  service: text('service'),
  estimatedValue: integer('estimated_value'),
  stage: text('stage'),
  owner: text('owner'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const companiesRelations = relations(companies, ({ many }) => ({
  contacts: many(contacts),
  deals: many(deals),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  company: one(companies, { fields: [contacts.companyId], references: [companies.id] }),
}));

export const dealsRelations = relations(deals, ({ one }) => ({
  company: one(companies, { fields: [deals.companyId], references: [companies.id] }),
}));
