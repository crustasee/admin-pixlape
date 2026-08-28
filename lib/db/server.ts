import "server-only";
import { CARDS, CardDetail, CardCategory, BadgeVariant, ExtendedAsset } from "./card";
import {
  ARTICLES,
  ArticleItem,
} from "./article";
import { TEAM_MEMBERS, TeamMember } from "./team";

// ────────────────────────────────────────── Digital Assets Server Service ──────────────────────────────────────────

/**
 * Fetches digital assets with optional filtering
 */
export async function fetchCardsFromDb(options?: {
  category?: string;
  badge?: BadgeVariant;
  limit?: number;
}): Promise<CardDetail[]> {
  return filterStaticCards(options);
}

/**
 * Fetches a single digital asset by ID
 */
export async function fetchCardByIdFromDb(id: string): Promise<CardDetail | undefined> {
  return getCardById(id);
}

function filterStaticCards(options?: {
  category?: string;
  badge?: BadgeVariant;
  limit?: number;
}): CardDetail[] {
  let result = [...CARDS];

  if (options?.badge) {
    result = result.filter((c) => c.badge === options.badge);
  }

  if (options?.category && options.category !== "ALL" && options.category !== "ALL ASSETS") {
    result = result.filter((c) =>
      c.categories.some(
        (cat) =>
          cat.toUpperCase() === options.category?.toUpperCase() ||
          cat.toUpperCase().replace(/\s+/g, "_") ===
            options.category?.toUpperCase().replace(/\s+/g, "_")
      )
    );
  }

  if (options?.limit) {
    result = result.slice(0, options.limit);
  }

  return result;
}

function getCardById(id: string): CardDetail | undefined {
  if (!id) return CARDS[0];
  const normalizedId = id.toLowerCase().startsWith("card-") ? id : `card-${id}`;
  return (
    CARDS.find((c) => c.id === id || c.id === normalizedId) ||
    CARDS.find((c) => c.id.endsWith(id)) ||
    CARDS[0]
  );
}

// ────────────────────────────────────────── Articles Server Service ──────────────────────────────────────────

/**
 * Fetches articles with optional filtering
 */
export async function fetchArticlesFromDb(options?: {
  featured?: boolean;
  category?: string;
  limit?: number;
}): Promise<ArticleItem[]> {
  return filterStaticArticles(options);
}

/**
 * Fetches an article by ID
 */
export async function fetchArticleByIdFromDb(id: string): Promise<ArticleItem | undefined> {
  if (!id) return ARTICLES[0];
  return ARTICLES.find((item) => item.id === id) || ARTICLES[0];
}

/**
 * Increments the like count for an article
 */
export async function incrementArticleLikesInDb(id: string): Promise<number | null> {
  const staticArt = ARTICLES.find((a) => a.id === id);
  if (staticArt) {
    staticArt.likes += 1;
    return staticArt.likes;
  }
  return null;
}

function filterStaticArticles(options?: {
  featured?: boolean;
  category?: string;
  limit?: number;
}): ArticleItem[] {
  let result = [...ARTICLES];

  if (typeof options?.featured === "boolean") {
    result = result.filter((a) => Boolean(a.featured) === options.featured);
  }

  if (options?.category && options.category !== "ALL") {
    result = result.filter(
      (a) => a.category.toUpperCase() === options.category?.toUpperCase()
    );
  }

  if (options?.limit) {
    result = result.slice(0, options.limit);
  }

  return result;
}

// ────────────────────────────────────────── Team Members Server Service ──────────────────────────────────────────

/**
 * Fetches all team members
 */
export async function fetchTeamMembersFromDb(roleFilter?: string): Promise<TeamMember[]> {
  return filterStaticTeam(roleFilter);
}

function filterStaticTeam(roleFilter?: string): TeamMember[] {
  if (!roleFilter || roleFilter === "ALL") {
    return TEAM_MEMBERS;
  }
  return TEAM_MEMBERS.filter((m) =>
    m.role.toUpperCase().includes(roleFilter.toUpperCase())
  );
}
