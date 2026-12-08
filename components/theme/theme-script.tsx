import { APPEARANCE_STORAGE_KEY, THEME_STORAGE_KEY } from "@/lib/theme";

/** Aplica modo e paleta antes da hidratação para evitar flash. */
export function ThemeScript() {
  const script = `(function(){try{var unifiedKey=${JSON.stringify(APPEARANCE_STORAGE_KEY)};var legacyKey=${JSON.stringify(THEME_STORAGE_KEY)};var d=document.documentElement;var mode="light";var scheme="neutro";var raw=localStorage.getItem(unifiedKey);if(raw){try{var p=JSON.parse(raw);if(p&&p.mode==="dark")mode="dark";if(p&&p.colorScheme==="lima")scheme="lima";}catch(e){}}else{var legacy=localStorage.getItem(legacyKey);if(legacy==="dark")mode="dark";}d.classList.remove("light","dark");d.classList.add(mode);d.dataset.colorScheme=scheme;d.style.colorScheme=mode;}catch(e){document.documentElement.classList.add("light");document.documentElement.dataset.colorScheme="neutro";}})();`;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}
