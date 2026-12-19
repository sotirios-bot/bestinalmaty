/**
 * Cache tags. Cached reads tag themselves; writes invalidate.
 * Coarse per-city tags keep invalidation simple and correct.
 */
export const tags = {
  listings: (city: string) => `listings:${city}`,
  listing: (id: string) => `listing:${id}`,
  neighbourhoods: (city: string) => `neighbourhoods:${city}`,
  votes: (city: string) => `votes:${city}`,
  videos: (city: string) => `videos:${city}`,
  categories: (city: string) => `categories:${city}`,
};
