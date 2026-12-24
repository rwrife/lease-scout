import { useState } from 'react';
import { CURRENCIES, currency } from './money';

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export function SettingsView({ onExport, onImport }: {
  onExport: (f: 'json' | 'csv') => Promise<string>;
  onImport: (json: string) => Promise<void>;
}) {
  const [theme, setTheme] = useState(localStorage.getItem('theme') ?? 'light');
  const [cur, setCur] = useState(currency());
  const [error, setError] = useState('');
  return (
    <section className="detail" aria-label="Settings">
      <h2>Settings</h2>
      <label>Theme
        <select value={theme} onChange={(e) => {
          setTheme(e.target.value);
          localStorage.setItem('theme', e.target.value);
          document.documentElement.dataset.theme = e.target.value;
        }}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label>Currency symbol
        <select value={cur} onChange={(e) => { setCur(e.target.value); localStorage.setItem('currency', e.target.value); }}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <p>Symbol only; amounts are shown as you entered them.</p>
      <h3>Your data</h3>
      <p>Everything is stored on this device only.</p>
      <div className="row">
        <button onClick={() => void onExport('json').then((t) => save('lease-scout.json', t, 'application/json'))}>Export JSON</button>
        <button onClick={() => void onExport('csv').then((t) => save('listings.csv', t, 'text/csv'))}>Export listings CSV</button>
      </div>
      <label>Import JSON (replaces current data)
        <input type="file" accept="application/json" onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setError('');
          void f.text().then(onImport).catch(() => setError('That file is not a valid Lease Scout export.'));
        }} />
      </label>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
