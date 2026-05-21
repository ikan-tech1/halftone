/**
 * Artist — the unified artist model.
 */
import { z } from 'zod';

export const ArtistSchema = z.object({
  /** Halftone-internal stable UUID. */
  id: z.string().uuid(),
  name: z.string().min(1),
  /** Sort name (e.g. "Beatles, The"). */
  sortName: z.string().optional(),
  /** MusicBrainz Artist ID. */
  mbid: z.string().uuid().optional(),
  /** Wikipedia/Wikidata entity id. */
  wikidataId: z.string().optional(),
  /** Discogs artist id. */
  discogsId: z.string().optional(),
  /** High-res artist image URL. */
  imageUrl: z.string().url().optional(),
  /** Short biography (HTML stripped). */
  biography: z.string().optional(),
  /** Tags/genres associated with this artist. */
  tags: z.array(z.string()).optional(),
  /** Country of origin, ISO 3166-1 alpha-2. */
  country: z.string().length(2).optional(),
  /** Year the artist began performing. */
  beginYear: z.number().int().optional(),
  /** Year the artist stopped performing (null = active). */
  endYear: z.number().int().nullable().optional(),
  createdAt: z.string().datetime().optional(),
});

export type Artist = z.infer<typeof ArtistSchema>;
