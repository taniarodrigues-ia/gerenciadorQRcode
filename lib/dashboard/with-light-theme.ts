/** Espera o navegador aplicar os estilos novos (dois quadros de pintura). */
function nextPaint(): Promise<void> {
  return new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
}

/**
 * Desliga transições enquanto o tema troca: sem isso a captura pega cores
 * no meio da transição (ainda escuras).
 */
function disableTransitions(): HTMLStyleElement {
  const style = document.createElement("style");
  style.textContent =
    "*,*::before,*::after{transition:none!important;animation-duration:0s!important}";
  document.head.appendChild(style);
  return style;
}

/** Painel opaco que esconde a troca de tema enquanto a captura acontece. */
function showCover(message: string): HTMLElement {
  const background = getComputedStyle(document.body).backgroundColor;
  const foreground = getComputedStyle(document.body).color;
  const cover = document.createElement("div");
  cover.setAttribute("role", "status");
  cover.setAttribute("aria-live", "polite");
  cover.textContent = message;
  Object.assign(cover.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483647",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      background && background !== "rgba(0, 0, 0, 0)" ? background : "#0a0a0a",
    color: foreground || "#fafafa",
    font: "500 14px system-ui, sans-serif",
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(cover);
  return cover;
}

/**
 * Roda `task` com a página no tema claro e depois volta ao tema anterior.
 * Só mexe nas classes do <html> (não altera a preferência salva). No tema
 * claro, roda direto, sem trocar nada.
 */
export async function withLightTheme<T>(
  task: () => Promise<T>,
  coverMessage = "Gerando PDF…",
): Promise<T> {
  const root = document.documentElement;
  if (!root.classList.contains("dark")) {
    return task();
  }

  const previousColorScheme = root.style.colorScheme;
  const cover = showCover(coverMessage);
  const noTransitions = disableTransitions();

  try {
    root.classList.remove("dark");
    root.classList.add("light");
    root.style.colorScheme = "light";
    await nextPaint();
    return await task();
  } finally {
    root.classList.remove("light");
    root.classList.add("dark");
    root.style.colorScheme = previousColorScheme;
    await nextPaint();
    noTransitions.remove();
    cover.remove();
  }
}
