// Shared by the pre-paint <head> script (app/layout.js) and ThemeContext.
export const THEME_STORAGE_KEY = "fabricPortalTheme";
export const THEME_PREFERENCES = ["light", "dark", "system"];

// Runs before first paint so a stored dark preference never flashes light.
// Default is "light": dark (or "system") applies only after a user opts in.
export const themeInitScript = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-bs-theme",d?"dark":"light");}catch(e){document.documentElement.setAttribute("data-bs-theme","light");}})();`;
