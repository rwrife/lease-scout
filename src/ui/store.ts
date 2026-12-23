import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApplicationStep, LeaseOffer, Listing, Showing } from '../domain';
import { exportSnapshot, exportJson, importJson, listingsToCsv, IndexedDbRepository, MemoryRepository, type Repository, type SearchSettings } from '../storage';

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
  const [showings, setShowings] = useState<Showing[]>([]);
  const [steps, setSteps] = useState<ApplicationStep[]>([]);
  const [settings, setSettings] = useState<SearchSettings>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    openRepo().then(async (r) => {
      repo.current = r;
      const [l, o, s, sh, st] = await Promise.all([r.list('listings'), r.list('offers'), r.getSettings(), r.list('showings'), r.list('steps')]);
      if (live) {
        setListings(l); setOffers(o); setSettings(s); setShowings(sh); setSteps(st);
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
  const saveShowing = useCallback(async (x: Showing) => {
    await repo.current!.put('showings', x);
    setShowings(await repo.current!.list('showings'));
  }, []);
  const removeShowing = useCallback(async (id: string) => {
    await repo.current!.remove('showings', id);
    setShowings(await repo.current!.list('showings'));
  }, []);
  const saveStep = useCallback(async (x: ApplicationStep) => {
    await repo.current!.put('steps', x);
    setSteps(await repo.current!.list('steps'));
  }, []);
  const removeStep = useCallback(async (id: string) => {
    await repo.current!.remove('steps', id);
    setSteps(await repo.current!.list('steps'));
  }, []);
  const saveSettings = useCallback(async (s: SearchSettings) => {
    await repo.current!.saveSettings(s);
    setSettings(s);
  }, []);
  const exportData = useCallback(async (format: 'json' | 'csv') => {
    const snap = await exportSnapshot(repo.current!);
    return format === 'json' ? exportJson(snap) : listingsToCsv(snap);
  }, []);
  const importData = useCallback(async (json: string) => {
    await importJson(repo.current!, json);
    window.location.reload();
  }, []);
  return { exportData, importData, listings, offers, showings, steps, settings, ready, save, remove, saveOffer, saveSettings, saveShowing, removeShowing, saveStep, removeStep };
}
