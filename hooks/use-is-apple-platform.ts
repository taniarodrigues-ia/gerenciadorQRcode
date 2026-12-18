import { useSyncExternalStore } from "react";

function subscribeNothing() {
  return () => {};
}

/**
 * true no macOS/iOS (atalhos com ⌘ Cmd); no servidor assume Ctrl
 * para o HTML inicial não divergir da hidratação.
 */
export function useIsApplePlatform(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () =>
      /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}
