const API_URL = import.meta.env.VITE_API_URL || '';

/**
 * Get the full URL for an image path.
 * If the path starts with '/uploads', it prepends the API URL.
 * Otherwise, it returns the path as is (for external URLs).
 * If the path is falsy, it returns the fallback (or a default placeholder).
 * 
 * @param {string} path - The image path from the database
 * @param {string} fallback - A fallback URL if path is missing
 * @returns {string} The full image URL
 */
export const getImageUrl = (path, fallback = 'https://i.pravatar.cc/150?img=12') => {
    if (!path) return fallback;

    // If it's a blob url (preview), return it as is
    if (path.startsWith('blob:')) return path;

    // If it's a relative path to uploads, prepend API URL
    if (path.startsWith('/uploads')) {
        // Ensure no double slash
        const baseUrl = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
        return `${baseUrl}${path}`;
    }

    // Otherwise (external url like google/facebook avatar), return as is
    return path;
};
