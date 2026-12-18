import { useSyncExternalStore } from "react";

/** Como o gráfico “Cadastros recentes” é desenhado. */
export type CreatedChartType = "line" | "bar";

const STORAGE_KEY = "qr-dashboard-created-chart:v1";
const DEFAULT_TYPE: CreatedChartType = "line";

const listeners = new Set<() => void>();

function readStoredType(): CreatedChartType {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "line" || raw === "bar") return raw;
  } catch {
    // quota / modo privado
  }
  return DEFAULT_TYPE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Mantém abas diferentes sincronizadas.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveCreatedChartType(type: CreatedChartType) {
  try {
    window.localStorage.setItem(STORAGE_KEY, type);
  } catch {
    // quota / modo privado
  }
  for (const listener of listeners) listener();
}

/**
 * Preferência salva no navegador. No servidor (e na hidratação) usa “linha”,
 * e troca para a escolha salva logo depois, sem erro de hidratação.
 */
export function useCreatedChartType(): CreatedChartType {
  return useSyncExternalStore(subscribe, readStoredType, () => DEFAULT_TYPE);
}
