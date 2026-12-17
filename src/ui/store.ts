import { useCallback, useEffect, useRef, useState } from 'react';
import type { Listing } from '../domain';
import { IndexedDbRepository, MemoryRepository, type Repository } from '../storage';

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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    openRepo().then(async (r) => {
      repo.current = r;
      const all = await r.list('listings');
      if (live) {
        setListings(all);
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
    setListings(await repo.current!.list('listings'));
  }, []);
  return { listings, ready, save, remove };
}
