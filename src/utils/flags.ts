import matches from '../data/matches';

const cache = new Map<string, string | null>();

export function flagFor(name: string): string | null {
  if (cache.has(name)) return cache.get(name)!;
  const m = matches.find(x => x.homeTeam === name || x.awayTeam === name);
  const flag = m
    ? (m.homeTeam === name ? m.homeFlag : m.awayFlag)
    : null;
  cache.set(name, flag);
  return flag;
}
