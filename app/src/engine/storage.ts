/* Local-first saving (D18). Every read/write is guarded so the game still works when storage is unavailable. */
const PREFIX = "pokefut:";
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: progress just won't persist */
  }
}

export interface Records {
  draftBest: number; // wins out of 4
  draftRuns: number;
  draftBestScore: number; // rating + chem
  fabled: number; // 193 squads drafted
  c151Best: string; // "W-D-L"
  c151BestPts: number;
  routeBest: string;
  routeBestPts: number;
  leagueBest: string;
  leagueBestPts: number;
  invincibles: number; // unbeaten seasons
  shinies: string[];
}
export const defaultRecords: Records = {
  draftBest: 0, draftRuns: 0, draftBestScore: 0, fabled: 0, c151Best: "–", c151BestPts: -1, routeBest: "–", routeBestPts: -1, leagueBest: "–", leagueBestPts: -1, invincibles: 0, shinies: [],
};
export const getRecords = () => ({ ...defaultRecords, ...load<Partial<Records>>("records", {}) });
export function updateRecords(fn: (r: Records) => Records) {
  save("records", fn(getRecords()));
}
