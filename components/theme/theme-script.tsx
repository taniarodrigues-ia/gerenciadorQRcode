import {
  APPEARANCE_STORAGE_KEY,
  COLOR_SCHEME_ALLOWED_IN_SCRIPT,
  THEME_STORAGE_KEY,
} from "@/lib/theme";
import { PALETTE_DATA_ATTR } from "@/lib/theme-dom";

/** Aplica modo e paleta antes da hidratação para evitar flash. */
export function ThemeScript() {
  const script = `(function(){try{var unifiedKey=${JSON.stringify(APPEARANCE_STORAGE_KEY)};var legacyKey=${JSON.stringify(THEME_STORAGE_KEY)};var paletteAttr=${JSON.stringify(PALETTE_DATA_ATTR)};var allowed=${JSON.stringify(COLOR_SCHEME_ALLOWED_IN_SCRIPT)};var d=document.documentElement;var mode="light";var scheme="neutro";var raw=localStorage.getItem(unifiedKey);if(raw){try{var p=JSON.parse(raw);if(p&&p.mode==="dark")mode="dark";if(p&&allowed[p.colorScheme])scheme=p.colorScheme;}catch(e){}}else{var legacy=localStorage.getItem(legacyKey);if(legacy==="dark")mode="dark";}d.classList.remove("light","dark");d.classList.add(mode);d.setAttribute(paletteAttr,scheme);d.removeAttribute("data-color-scheme");d.style.colorScheme=mode;}catch(e){document.documentElement.classList.add("light");document.documentElement.setAttribute(${JSON.stringify(PALETTE_DATA_ATTR)},"neutro");}})();`;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}
