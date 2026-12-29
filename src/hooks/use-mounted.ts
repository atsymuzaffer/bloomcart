import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Tarayıcıda saklanan değerler ancak ilk çizimden sonra okunabilir; sunucu çıktısıyla uyuşmazlığı önler. */
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
