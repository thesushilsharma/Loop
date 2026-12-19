import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import type { SentimentTierId } from "@/lib/sentiment-tiers";
import type { TuitionTierId } from "@/lib/tuition-tiers";

const createdAt = timestamp("created_at").notNull().defaultNow();
const updatedAt = timestamp("updated_at")
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

// Users table
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authId: text("auth_Id").notNull().unique(),
    name: text("name").notNull(),
    emailId: text("email").notNull().unique(), //passwordless login email otp
    createdAt,
  },
  (table) => [
    index("auth_user_id_idx").on(table.authId),
    index("email_idx").on(table.emailId),
  ],
);

// Universities table
export const universities = pgTable("universities", {
  universityId: serial("university_id").primaryKey(),
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description"),
  country: varchar("country", { length: 100 }).notNull(),
  region: varchar("region", { length: 100 }).notNull(),
  address: text("address").notNull(),
  maps: text("maps_url"),
  imageUrl: varchar("image_url", { length: 255 }),
  websiteLink: varchar("website_url", { length: 255 }).notNull(),
  linkedinLink: varchar("linkedin_url", { length: 255 }),
  studentCount: varchar("student_count", { length: 64 }),
  tuitionTier: varchar("tuition_tier", {
    length: 8,
  }).$type<TuitionTierId | null>(),
  tuitionRange: varchar("tuition_range", { length: 64 }),
  featured: boolean("featured").notNull().default(false),
  createdAt,
});

// Reviews table
export const reviews = pgTable(
  "reviews",
  {
    reviewId: serial("review_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, {
        onDelete: "cascade",
      }),
    universityId: serial("university_id")
      .notNull()
      .references(() => universities.universityId, {
        onDelete: "cascade",
      }),
    verdict: varchar("verdict", { length: 16 })
      .$type<SentimentTierId>()
      .notNull(),
    topic: varchar("topic", { length: 32 }),
    content: text("content").notNull(),
    votes: integer("votes").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("user_review_idx").on(table.authId, table.universityId)],
);

// Review helpful votes table
export const reviewVotes = pgTable(
  "review_votes",
  {
    voteId: serial("vote_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    reviewId: integer("review_id")
      .notNull()
      .references(() => reviews.reviewId, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    uniqueIndex("review_vote_unique_idx").on(table.reviewId, table.authId),
  ],
);

// Private per-user campus bookmarks table
export const bookmarks = pgTable(
  "bookmarks",
  {
    bookmarkId: serial("bookmark_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    universityId: integer("university_id")
      .notNull()
      .references(() => universities.universityId, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    uniqueIndex("user_university_bookmark_idx").on(
      table.authId,
      table.universityId,
    ),
  ],
);

// Posts table
export const posts = pgTable(
  "posts",
  {
    postId: serial("post_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, {
        onDelete: "cascade",
      }),
    universityId: serial("university_id")
      .notNull()
      .references(() => universities.universityId, {
        onDelete: "cascade",
      }),
    title: varchar("title", { length: 200 }).notNull(),
    topic: varchar("topic", { length: 32 }),
    content: text("content").notNull(),
    isUpVote: boolean("is_up_vote").notNull().default(false),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("title_idx").on(table.title),
    index("user_post_idx").on(table.authId),
  ],
);

// Comments table
export const comments = pgTable(
  "comments",
  {
    commentId: serial("comment_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, {
        onDelete: "cascade",
      }),
    postId: serial("post_id")
      .notNull()
      .references(() => posts.postId, {
        onDelete: "cascade",
      }),
    parentCommentId: integer("parent_comment_id").references(
      (): AnyPgColumn => comments.commentId,
      {
        onDelete: "cascade",
      },
    ),
    content: text("content").notNull(),
    votes: integer("votes").notNull().default(0),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("user_comment_idx").on(table.authId),
    index("comment_parent_idx").on(table.parentCommentId),
  ],
);

// Suggestion post votes table
export const postVotes = pgTable(
  "post_votes",
  {
    voteId: serial("vote_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.postId, { onDelete: "cascade" }),
    isUpvote: boolean("is_upvote").notNull(),
    createdAt,
  },
  (table) => [index("post_vote_idx").on(table.postId, table.authId)],
);

// Suggestion comment votes table
export const commentVotes = pgTable(
  "comment_votes",
  {
    voteId: serial("vote_id").primaryKey(),
    authId: text("auth_Id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    commentId: integer("comment_id")
      .notNull()
      .references(() => comments.commentId, { onDelete: "cascade" }),
    isUpvote: boolean("is_upvote").notNull(),
    createdAt,
  },
  (table) => [index("comment_vote_idx").on(table.commentId, table.authId)],
);

// Relations
export const universityRelations = relations(universities, ({ many }) => ({
  reviews: many(reviews),
  posts: many(posts),
}));

export const postRelations = relations(posts, ({ one, many }) => ({
  university: one(universities, {
    fields: [posts.universityId],
    references: [universities.universityId],
  }),
  comments: many(comments),
}));

export const commentRelations = relations(comments, ({ one }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.postId],
  }),
}));

export const postVotesRelations = relations(postVotes, ({ one }) => ({
  post: one(posts, {
    fields: [postVotes.postId],
    references: [posts.postId],
  }),
  user: one(users, {
    fields: [postVotes.authId],
    references: [users.authId],
  }),
}));

export const commentVotesRelations = relations(commentVotes, ({ one }) => ({
  comment: one(comments, {
    fields: [commentVotes.commentId],
    references: [comments.commentId],
  }),
  user: one(users, {
    fields: [commentVotes.authId],
    references: [users.authId],
  }),
}));

export const reviewRelations = relations(reviews, ({ one, many }) => ({
  university: one(universities, {
    fields: [reviews.universityId],
    references: [universities.universityId],
  }),
  votes: many(reviewVotes),
}));

export const reviewVotesRelations = relations(reviewVotes, ({ one }) => ({
  review: one(reviews, {
    fields: [reviewVotes.reviewId],
    references: [reviews.reviewId],
  }),
  user: one(users, {
    fields: [reviewVotes.authId],
    references: [users.authId],
  }),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  university: one(universities, {
    fields: [bookmarks.universityId],
    references: [universities.universityId],
  }),
  user: one(users, {
    fields: [bookmarks.authId],
    references: [users.authId],
  }),
}));

// Users insert schema
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// University insert schema
export const insertUniversitySchema = createInsertSchema(universities).omit({
  universityId: true,
  createdAt: true,
});

// Review insert schema
export const insertReviewSchema = createInsertSchema(reviews).omit({
  reviewId: true,
  votes: true,
  createdAt: true,
  updatedAt: true,
});

// Post insert schema
export const insertPostSchema = createInsertSchema(posts).omit({
  postId: true,
  createdAt: true,
  updatedAt: true,
});

// Comment insert schema
export const insertCommentSchema = createInsertSchema(comments).omit({
  commentId: true,
  votes: true,
  createdAt: true,
  updatedAt: true,
});
