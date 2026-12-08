/**
 * Site search: a button that opens Evergreen's command palette over a JSON index built at build
 * time (/search-index.json: every page and every h2 and h3). Fully static: the index is fetched
 * the first time the palette opens and matched in the browser. `/` or Ctrl+K (⌘K) opens it.
 */
import { useNavigate } from '@tanstack/react-router';
import { SearchIcon } from 'lucide-react';
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Kbd } from '~/evergreen/components/evergreen/kbd';
import { Button } from '~/evergreen/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/evergreen/components/ui/command';
import { PLUGINS } from '~/site/plugins';
import type { SearchEntry } from '~/site/types';

let indexPromise: Promise<SearchEntry[]> | null = null;
function loadIndex(): Promise<SearchEntry[]> {
  indexPromise ??= fetch('/search-index.json')
    .then((r) => (r.ok ? (r.json() as Promise<SearchEntry[]>) : []))
    .catch(() => {
      indexPromise = null;
      return [];
    });
  return indexPromise;
}

const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Every word must appear; titles that start with or contain the query rank first. */
export function rank(entries: SearchEntry[], query: string, plugin?: string): SearchEntry[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: Array<[number, SearchEntry]> = [];
  for (const e of entries) {
    const title = fold(e.title);
    const hay = `${title} ${fold(e.page ?? '')} ${fold(e.text)}`;
    if (!words.every((w) => hay.includes(w))) continue;
    let score = 0;
    const q = words.join(' ');
    if (title === q) score += 100;
    else if (title.startsWith(q)) score += 60;
    else if (title.includes(q)) score += 40;
    score += words.filter((w) => title.includes(w)).length * 10;
    if (!e.page) score += 5;
    if (plugin && e.plugin === plugin) score += 15;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, e]) => e);
}

function typingInField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

const SearchContext = createContext<{ show: () => void; trigger: RefObject<HTMLElement | null> }>({
  show: () => {},
  trigger: { current: null },
});

/** Holds the one palette for the page; SearchButton opens it. */
export function SearchProvider({ plugin, children }: { plugin?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  const show = useCallback(() => {
    setOpen(true);
    void loadIndex().then(setEntries);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        show();
      } else if (e.key === '/' && !typingInField(e.target)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show]);

  const results = useMemo(
    () => rank(entries, query, plugin).slice(0, 30),
    [entries, query, plugin],
  );
  const groups = useMemo(() => {
    const by = new Map<string, SearchEntry[]>();
    for (const r of results) by.set(r.plugin, [...(by.get(r.plugin) ?? []), r]);
    return [...by.entries()];
  }, [results]);

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    const [to = '/', hash] = href.split('#', 2);
    void navigate({ to, hash });
  };
  const value = useMemo(() => ({ show, trigger }), [show]);

  return (
    <SearchContext.Provider value={value}>
      {children}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search the docs"
        description="Type to find a page or a section, then press Enter."
        returnFocusTo={() => trigger.current}
        commandProps={{ shouldFilter: false, loop: true }}
      >
        {/* form-layer: exempt (filters the list as you type) */}
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search commands, permissions, config keys ..."
        />
        <CommandList>
          {query.trim() ? <CommandEmpty>No pages match “{query.trim()}”.</CommandEmpty> : null}
          {groups.map(([id, items]) => (
            <CommandGroup key={id} heading={PLUGINS.find((p) => p.id === id)?.name ?? id}>
              {items.map((item) => (
                <CommandItem key={item.href} value={item.href} onSelect={() => go(item.href)}>
                  <span className="grid min-w-0">
                    <span className="truncate">{item.title}</span>
                    {item.page ? (
                      <span className="truncate text-xs text-fg-muted">{item.page}</span>
                    ) : null}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </SearchContext.Provider>
  );
}

/** Opens the palette: a wide field-like button, or a square icon button (`compact`). */
export function SearchButton({ compact = false }: { compact?: boolean }) {
  const { show, trigger } = useContext(SearchContext);
  const open = (e: MouseEvent<HTMLButtonElement>) => {
    trigger.current = e.currentTarget;
    show();
  };
  if (compact) {
    return (
      <Button variant="ghost" size="icon" aria-label="Search the docs" onClick={open}>
        <SearchIcon aria-hidden="true" />
      </Button>
    );
  }
  return (
    <Button
      variant="secondary"
      onClick={open}
      className="w-[340px] max-w-full justify-start text-fg-muted"
    >
      <SearchIcon aria-hidden="true" />
      <span className="flex-1 text-left">Search the docs</span>
      <Kbd>/</Kbd>
    </Button>
  );
}
