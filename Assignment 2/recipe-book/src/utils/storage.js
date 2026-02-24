// src/utils/storage.js
// Favorites + optional recipe draft (single set of exports)

const FAVORITES_KEY = "recipe_favorites_v1";
const DRAFT_KEY = "recipe_draft_v1";

// ---------- Favorites ----------
export function loadFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function saveFavorites(favoriteIds) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
}

// ---------- Draft ----------
export function loadRecipeDraft() {
    try {
        const raw = localStorage.getItem(DRAFT_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

export function saveRecipeDraft(draftObj) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draftObj));
}

export function clearRecipeDraft() {
    localStorage.removeItem(DRAFT_KEY);
}