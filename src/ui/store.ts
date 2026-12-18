import { useCallback, useEffect, useRef, useState } from 'react';
import type { LeaseOffer, Listing } from '../domain';
import { IndexedDbRepository, MemoryRepository, type Repository, type SearchSettings } from '../storage';

async function openRepo(): Promise<Repository> {
  try {
    if (typeof indexedDB !== 'undefined') return await IndexedDbRepository.open();
  } catch {
    /* fall through to memory */
  }
  return new MemoryRepository();
}

export function useListings() {
  const repo = useRef<Repository | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [offers, setOffers] = useState<LeaseOffer[]>([]);
  const [settings, setSettings] = useState<SearchSettings>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    openRepo().then(async (r) => {
      repo.current = r;
      const [l, o, s] = await Promise.all([r.list('listings'), r.list('offers'), r.getSettings()]);
      if (live) {
        setListings(l); setOffers(o); setSettings(s);
        setReady(true);
      }
    });
    return () => { live = false; };
  }, []);

  const save = useCallback(async (l: Listing) => {
    await repo.current!.put('listings', l);
    setListings(await repo.current!.list('listings'));
  }, []);
  const remove = useCallback(async (id: string) => {
    await repo.current!.remove('listings', id);
    for (const o of (await repo.current!.list('offers')).filter((x) => x.listingId === id)) await repo.current!.remove('offers', o.id);
    setListings(await repo.current!.list('listings'));
    setOffers(await repo.current!.list('offers'));
  }, []);
  const saveOffer = useCallback(async (o: LeaseOffer) => {
    await repo.current!.put('offers', o);
    setOffers(await repo.current!.list('offers'));
  }, []);
  const saveSettings = useCallback(async (s: SearchSettings) => {
    await repo.current!.saveSettings(s);
    setSettings(s);
  }, []);
  return { listings, offers, settings, ready, save, remove, saveOffer, saveSettings };
}
