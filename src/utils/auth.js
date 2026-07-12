// ─── Auth Utility Helpers ────────────────────────────────────────────────────
// These functions manage the user session in localStorage using JWT tokens.

const TOKEN_KEY = 'waymate_token';
const USER_KEY  = 'waymate_current_user';

/**
 * Save a JWT token and decoded user info to localStorage.
 * Called after successful login, signup, or Google OAuth.
 */
export function saveAuth(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Get the stored JWT token string, or null if not logged in.
 */
export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get the stored user object, or null if not logged in.
 */
export function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Returns true if the user is currently logged in (has a token).
 */
export function isLoggedIn() {
    return !!getToken();
}

/**
 * Clear all auth data from localStorage (logout).
 */
export function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}
/**
 * Save only the chosen role to the current user in localStorage.
 */
export function saveRole(role) {
    const user = getUser();
    if (user) {
        user.role = role;
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
}
