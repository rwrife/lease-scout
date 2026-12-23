import { useEffect, useState } from 'react';
import { transition, type ListingStatus } from './domain';
import { useListings } from './ui/store';
import { useIsMobile } from './ui/useIsMobile';
import { ListingList } from './ui/ListingList';
import { ListingDetail } from './ui/ListingDetail';
import { ListingForm } from './ui/ListingForm';
import { CompareView } from './ui/CompareView';
import { SettingsView } from './ui/SettingsView';
import { ScheduleView } from './ui/ScheduleView';
import './ui/app.css';

type Mode = { kind: 'view' } | { kind: 'compare' } | { kind: 'schedule' } | { kind: 'settings' } | { kind: 'add' } | { kind: 'edit'; id: string };

export function App() {
  const { exportData, importData, listings, offers, showings, steps, settings, ready, save, remove, saveOffer, saveSettings, saveShowing, removeShowing, saveStep, removeStep } = useListings();
  const mobile = useIsMobile();
  const [selectedId, setSelectedId] = useState<string>();
  const [mode, setMode] = useState<Mode>({ kind: 'view' });
  const [menu, setMenu] = useState<{ id: string; x: number; y: number }>();
  const [listWidth, setListWidth] = useState(320);

  const selected = listings.find((l) => l.id === selectedId);
  const onList = mobile && mode.kind === 'view' && !selected;

  // Android hardware back button (Capacitor); no-op on web/Electron.
  useEffect(() => {
    let remove: (() => void) | undefined;
    import('@capacitor/app')
      .then(async ({ App: CapApp }) => {
        const h = await CapApp.addListener('backButton', () => {
          if (mode.kind !== 'view') setMode({ kind: 'view' });
          else if (selectedId) setSelectedId(undefined);
          else void CapApp.exitApp();
        });
        remove = () => void h.remove();
      })
      .catch(() => undefined);
    return () => remove?.();
  }, [mode.kind, selectedId]);

  // Desktop keyboard shortcuts: Ctrl+N new listing, Escape closes form/menu.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') { e.preventDefault(); setMode({ kind: 'add' }); }
      if (e.key === 'Escape') { setMenu(undefined); setMode({ kind: 'view' }); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const setStatus = (id: string, to: ListingStatus) => {
    const l = listings.find((x) => x.id === id);
    if (l) void save({ ...l, status: transition(l.status, to) });
  };

  const editing = mode.kind === 'edit' ? listings.find((l) => l.id === mode.id) : undefined;
  const form = (mode.kind === 'add' || editing) && (
    <ListingForm
      initial={editing}
      onCancel={() => setMode({ kind: 'view' })}
      onSave={(l) => { void save(l).then(() => { setSelectedId(l.id); setMode({ kind: 'view' }); }); }}
    />
  );
  const detail = selected && (
    <ListingDetail
      listing={selected}
      onStatus={(s) => setStatus(selected.id, s)}
      onEdit={() => setMode({ kind: 'edit', id: selected.id })}
      onDelete={() => { void remove(selected.id); setSelectedId(undefined); }}
    />
  );
  const compare = mode.kind === 'compare' && <CompareView listings={listings} offers={offers} settings={settings} onSettings={(s) => void saveSettings(s)} onAddOffer={(o) => void saveOffer(o)} />;
  const schedule = mode.kind === 'schedule' && (
    <ScheduleView
      listings={listings} showings={showings} steps={steps}
      onSaveShowing={(x) => void saveShowing(x)} onRemoveShowing={(id) => void removeShowing(id)}
      onSaveStep={(x) => void saveStep(x)} onRemoveStep={(id) => void removeStep(id)}
    />
  );
  const settingsView = mode.kind === 'settings' && <SettingsView onExport={exportData} onImport={importData} />;
  const main = settingsView || schedule || compare || form || detail || <p className="empty">Select a listing or add a new one (Ctrl+N).</p>;

  if (!ready) return <p className="empty">Loading…</p>;

  if (mobile) {
    return (
      <div className="shell mobile" onClick={() => setMenu(undefined)}>
        <header className="appbar">
          {!onList && <button aria-label="Back" onClick={() => { setMode({ kind: 'view' }); setSelectedId(undefined); }}>←</button>}
          <h1>Lease Scout</h1>
        </header>
        <main className="content">
          {onList ? <ListingList listings={listings} onSelect={setSelectedId} /> : main}
        </main>
        <nav className="bottomnav" aria-label="Primary">
          <button aria-current={onList ? 'page' : undefined} onClick={() => { setMode({ kind: 'view' }); setSelectedId(undefined); }}>Listings</button>
          <button onClick={() => setMode({ kind: 'add' })}>Add</button>
          <button onClick={() => { setSelectedId(undefined); setMode({ kind: 'compare' }); }}>Compare</button>
          <button onClick={() => { setSelectedId(undefined); setMode({ kind: 'schedule' }); }}>Schedule</button>
          <button onClick={() => { setSelectedId(undefined); setMode({ kind: 'settings' }); }}>Settings</button>
        </nav>
      </div>
    );
  }

  return (
    <div className="shell desktop" onClick={() => setMenu(undefined)}>
      <header className="titlebar">
        <h1>Lease Scout</h1>
        <button onClick={() => setMode({ kind: 'compare' })}>Compare</button>
        <button onClick={() => setMode({ kind: 'schedule' })}>Schedule</button>
        <button onClick={() => setMode({ kind: 'settings' })}>Settings</button>
        <button className="primary" onClick={() => setMode({ kind: 'add' })} title="Ctrl+N">Add listing</button>
      </header>
      <div className="panes">
        <aside style={{ width: listWidth }}>
          <ListingList
            listings={listings}
            selectedId={selectedId}
            onSelect={(id) => { setSelectedId(id); setMode({ kind: 'view' }); }}
            onContext={(id, x, y) => setMenu({ id, x, y })}
          />
        </aside>
        <div
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize list"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setListWidth((w) => Math.max(200, w - 16));
            if (e.key === 'ArrowRight') setListWidth((w) => Math.min(600, w + 16));
          }}
          onMouseDown={(e) => {
            const startX = e.clientX, startW = listWidth;
            const move = (m: MouseEvent) => setListWidth(Math.min(600, Math.max(200, startW + m.clientX - startX)));
            const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', up);
          }}
        />
        <main className="content">{main}</main>
      </div>
      {menu && (
        <ul className="ctxmenu" role="menu" style={{ left: menu.x, top: menu.y }}>
          <li role="none"><button role="menuitem" onClick={() => { setSelectedId(menu.id); setMode({ kind: 'edit', id: menu.id }); }}>Edit</button></li>
          <li role="none"><button role="menuitem" onClick={() => { void remove(menu.id); if (selectedId === menu.id) setSelectedId(undefined); }}>Delete</button></li>
        </ul>
      )}
    </div>
  );
}
