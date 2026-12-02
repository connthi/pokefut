import { useEffect, useState } from "react";

export const go = (path: string) => { window.location.hash = path; window.scrollTo(0, 0); };
export function useRoute() {
  const read = () => (window.location.hash.replace(/^#/, "") || "/").split("?")[0];
  const [path, setPath] = useState(read);
  useEffect(() => {
    const on = () => setPath(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}
export const queryParam = (k: string) => new URLSearchParams(window.location.hash.split("?")[1] || "").get(k);
