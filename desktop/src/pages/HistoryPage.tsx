import { useState } from 'react';
import { copyToClipboard, deleteHistoryItem, getHistory } from '../lib/bridge';
import type { TranscriptEntry } from '../lib/mockData';

export function HistoryPage() {
  const [entries, setEntries] = useState<TranscriptEntry[]>(() => getHistory());
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleEntries = normalizedQuery
    ? entries.filter((item) => item.unicode.toLowerCase().includes(normalizedQuery))
    : entries;

  async function handleCopy(key: string, text: string) {
    await copyToClipboard(text);
    setCopiedId(key);
    setTimeout(() => {
      setCopiedId((current) => (current === key ? null : current));
    }, 1400);
  }

  function handleDelete(id: string) {
    setEntries(deleteHistoryItem(id));
  }

  function handleSyncToPhone() {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1200);
  }

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center pt-gutter-sm pb-gutter-lg px-gutter-lg">
      <div className="w-full max-w-4xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-headline-lg text-on-surface">History</h1>
          <div className="flex items-center gap-gutter-sm">
            <label className="relative flex items-center w-64">
              <span className="sr-only font-body text-label-sm">Search</span>
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-gutter-md py-2 rounded-full glass-tier-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <button
              type="button"
              onClick={handleSyncToPhone}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                phonelink_ring
              </span>
              <span className="font-body text-label-lg">
                {syncing ? 'Synced' : 'Sync to Phone'}
              </span>
            </button>
          </div>
        </div>

        <section aria-label="Saved translations" className="flex flex-col gap-gutter-md">
          {visibleEntries.map((entry) => {
            const unicodeKey = `${entry.id}-unicode`;
            const karthikaKey = `${entry.id}-karthika`;
            return (
              <article
                key={entry.id}
                className="group w-full rounded-xl glass-tier-2 p-gutter-xl flex flex-col gap-gutter-md"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <h2 className="font-malayalam text-malayalam-card leading-[1.75] py-0.5 text-on-surface">
                    {entry.unicode}
                  </h2>
                  <span className="font-body text-label-sm text-on-surface-variant whitespace-nowrap tabular-nums pt-1">
                    {entry.timestamp}
                  </span>
                </header>

                <footer className="flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Delete item"
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus:opacity-100 inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-opacity duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                  </button>

                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => handleCopy(unicodeKey, entry.unicode)}
                      className="px-gutter-md py-2 rounded-full glass-tier-3 text-on-surface transition-colors duration-state-change"
                    >
                      <span className="font-body text-label-lg">
                        {copiedId === unicodeKey ? 'Copied!' : 'Copy Unicode'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(karthikaKey, entry.karthika)}
                      className="px-gutter-md py-2 rounded-full btn-sapphire bg-primary text-on-primary transition-colors duration-state-change"
                    >
                      <span className="font-body text-label-lg">
                        {copiedId === karthikaKey ? 'Copied!' : 'Copy ML-TT'}
                      </span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </section>

        <footer className="pt-gutter-sm text-center">
          <p className="font-body text-label-sm text-on-surface-variant">
            Stored locally on this device
          </p>
        </footer>
      </div>
    </main>
  );
}
