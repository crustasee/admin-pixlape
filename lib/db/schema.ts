import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

const createdAt = () => text("created_at").notNull();
const updatedAt = () => text("updated_at").notNull();
export const assets = sqliteTable("assets", {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    thumbnail: text("thumbnail").notNull(),
    banner: text("banner").notNull(),
    icon: text("icon").notNull(),
    badge: text("badge", { enum: ["free", "paid", "premium"] }).notNull(),
    categories: text("categories").notNull(),
    description: text("description").notNull(),
    requirements: text("requirements").notNull(),
    downloadUrl: text("download_url").notNull(),
    donateUrl: text("donate_url"),
    version: text("version"),
    fileSize: text("file_size"),
    fileType: text("file_type"),
    fileFormat: text("file_format"),
    license: text("license"),
    changelog: text("changelog"),
    features: text("features"),
    specs: text("specs"),
    checksum: text("checksum"),
    author: text("author"),
    price: real("price"),
    downloads: integer("downloads").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
});

export const articles = sqliteTable("articles", {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull(),
    excerpt: text("excerpt").notNull(),
    date: text("date").notNull(),
    readTime: text("read_time").notNull(),
    author: text("author").notNull(),
    authorAvatar: text("author_avatar"),
    authorRole: text("author_role"),
    image: text("image").notNull(),
    category: text("category").notNull(),
    likes: integer("likes").notNull().default(0),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    leadParagraph: text("lead_paragraph"),
    sections: text("sections"),
    quote: text("quote"),
    checklist: text("checklist"),
    codeSnippet: text("code_snippet"),
    conclusion: text("conclusion"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
});

export const teamMembers = sqliteTable("team_members", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    role: text("role").notNull(),
    avatar: text("avatar").notNull(),
    bio: text("bio").notNull(),
    experienceYears: integer("experience_years").notNull(),
    joinedYear: integer("joined_year").notNull(),
    skills: text("skills").notNull(),
    resume: text("resume").notNull(),
    socials: text("socials").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
});

export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
export type TeamMember = typeof teamMembers.$inferSelect;
export type NewTeamMember = typeof teamMembers.$inferInsert;
