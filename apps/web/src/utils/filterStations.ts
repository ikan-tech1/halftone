import type { Station } from '@halftone/state';

export interface StationFilterOptions {
  query: string;
  source: string;
  mood: string | null;
}

export interface RankedStation {
  station: Station;
  score: number;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'for',
  'and',
  'or',
  'of',
  'to',
  'is',
  'with',
  'on',
  'i',
  'me',
  'my',
  'some',
  'something',
  'music',
  'station',
  'sound',
  'sounds',
  'songs',
  'song',
  'mix',
  // The next two are user-input stopwords, not microcopy. DESIGN_MANIFESTO
  // §7 bans the word from product copy we *write*, not from terms we *match*
  // in user queries — we recognize and strip them, we don't show them back.
  'vibes',
  'vibe',
  'mood',
]);

const SYNONYMS: Record<string, string[]> = {
  rainy: ['ambient', 'chill', 'mellow', 'lofi'],
  rain: ['ambient', 'chill', 'mellow', 'lofi'],
  night: ['ambient', 'sleep', 'mellow', 'chill', 'lofi'],
  late: ['ambient', 'sleep', 'mellow', 'chill', 'lofi'],
  space: ['space', 'ambient', 'drone'],
  galaxy: ['space', 'ambient'],
  coding: ['focus', 'electronic', 'instrumental'],
  code: ['focus', 'electronic', 'instrumental'],
  work: ['focus', 'instrumental'],
  workout: ['energy', 'electronic', 'beats'],
  gym: ['energy', 'electronic', 'beats'],
  psychedelic: ['trippy', 'psybient', 'psytrance', 'experimental'],
  trip: ['trippy', 'psybient', 'psychedelic'],
  trippy: ['trippy', 'psybient', 'psychedelic', 'experimental'],
  driving: ['synthwave', 'retrowave', 'energy', 'rock'],
  drive: ['synthwave', 'retrowave', 'energy', 'rock'],
  retro: ['synthwave', 'retrowave', 'vaporwave'],
  cyber: ['synthwave', 'cyberpunk', 'electronic'],
  cyberpunk: ['synthwave', 'cyberpunk', 'electronic'],
  meditate: ['ambient', 'drone', 'sleep', 'chill'],
  meditation: ['ambient', 'drone', 'sleep', 'chill'],
  jazzy: ['jazz', 'lounge'],
  party: ['energy', 'electropop', 'house'],
  beats: ['beats', 'electronic', 'house', 'downtempo'],
};

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandToken(token: string): string[] {
  const expansions = new Set<string>([token]);
  const synonyms = SYNONYMS[token];
  if (synonyms) synonyms.forEach((s) => expansions.add(s));
  return Array.from(expansions);
}

function scoreField(field: string, expansions: string[], weight: number): number {
  let score = 0;
  const lowered = field.toLowerCase();
  for (const term of expansions) {
    if (lowered === term) {
      score += weight * 3;
    } else if (lowered.startsWith(term)) {
      score += weight * 2;
    } else if (lowered.includes(term)) {
      score += weight;
    }
  }
  return score;
}

export function scoreStation(station: Station, query: string): number {
  const tokens = tokenize(query);
  if (tokens.length === 0) return 0;

  let total = 0;
  for (const token of tokens) {
    const expansions = expandToken(token);
    total += scoreField(station.name, expansions, 5);
    total += scoreField(station.genre, expansions, 4);
    total += scoreField(station.description, expansions, 2);
    for (const tag of station.tags) total += scoreField(tag, expansions, 3);
    for (const mood of station.moods) total += scoreField(mood, expansions, 4);
  }
  return total;
}

export function rankStations(stations: Station[], query: string): RankedStation[] {
  return stations
    .map((station) => ({ station, score: scoreStation(station, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function filterStations(
  stations: Station[],
  { query, source, mood }: StationFilterOptions,
): Station[] {
  const q = query.trim();

  const baseList = stations.filter((station) => {
    if (source !== 'all' && source !== 'fav' && station.source !== source) return false;
    if (mood && !station.moods.includes(mood)) return false;
    return true;
  });

  if (!q) return baseList;

  const ranked = rankStations(baseList, q);
  if (ranked.length > 0) return ranked.map((r) => r.station);

  // Fallback: literal substring match against everything in case the search
  // was very short / not tokenizable.
  const lowered = q.toLowerCase();
  return baseList.filter((station) => {
    const haystack = [
      station.name,
      station.genre,
      station.description,
      ...station.tags,
      ...station.moods,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(lowered);
  });
}

export interface SearchSuggestion {
  text: string;
  label: string;
  type: 'mood' | 'genre' | 'station' | 'tag';
}

export function getSearchSuggestions(
  stations: Station[],
  query: string,
  limit = 6,
): SearchSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const suggestions: SearchSuggestion[] = [];
  const seen = new Set<string>();

  const add = (suggestion: SearchSuggestion): void => {
    const key = `${suggestion.type}:${suggestion.text.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push(suggestion);
  };

  // Mood suggestions
  const moods = ['chill', 'focus', 'sleep', 'trippy', 'energy'];
  for (const mood of moods) {
    if (mood.startsWith(q)) {
      add({ text: mood, label: `Mood · ${mood}`, type: 'mood' });
    }
  }

  // Station name and genre and tag suggestions
  for (const station of stations) {
    if (station.name.toLowerCase().includes(q)) {
      add({ text: station.name, label: `${station.icon} ${station.name}`, type: 'station' });
    }
    if (station.genre.toLowerCase().includes(q)) {
      add({ text: station.genre, label: `Genre · ${station.genre}`, type: 'genre' });
    }
    for (const tag of station.tags) {
      if (tag.toLowerCase().startsWith(q)) {
        add({ text: tag, label: `Tag · ${tag}`, type: 'tag' });
      }
    }
    if (suggestions.length >= limit * 2) break;
  }

  return suggestions.slice(0, limit);
}
