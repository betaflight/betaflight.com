import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import { useHistory } from '@docusaurus/router';
import { FULL_TEXT_SEARCH_AVAILABLE, searchSite, type SearchResult } from '@site/src/components/search/searchSite';
import styles from './styles.module.css';

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12.5 12.5 17 17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function SearchBar() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState('Ctrl K');
  const history = useHistory();
  const listId = useId();

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const close = () => dialogRef.current?.close();

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) {
      setShortcut('⌘ K');
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const onClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        dialog?.close();
      }
    };
    dialog?.addEventListener('click', onClick);
    return () => dialog?.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    let current = true;
    searchSite(query).then((found) => {
      if (current) {
        setResults(found);
        setActive(0);
      }
    });
    return () => {
      current = false;
    };
  }, [query]);

  const go = (result: SearchResult) => {
    close();
    if (result.to) {
      history.push(result.to);
    } else if (result.href) {
      window.open(result.href, '_blank', 'noopener,noreferrer');
    }
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length) {
        setActive((i) => (i + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
      }
    } else if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open} aria-haspopup="dialog">
        <SearchIcon />
        <span className={styles.triggerText}>Search</span>
        <kbd className={styles.kbd} aria-hidden="true">
          {shortcut}
        </kbd>
      </button>
      <dialog ref={dialogRef} className={styles.dialog} aria-label="Search Betaflight">
        <div className={styles.panel}>
          <div className={styles.field}>
            <SearchIcon />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={FULL_TEXT_SEARCH_AVAILABLE ? 'Search the documentation' : 'Jump to a page'}
              aria-label="Search"
              aria-controls={listId}
              aria-describedby={`${listId}-hint`}
              autoComplete="off"
              spellCheck={false}
            />
            <button type="button" className={styles.close} onClick={close}>
              Esc
            </button>
          </div>
          <p id={`${listId}-hint`} className="sr-only">
            Results update as you type. Press Enter to open the highlighted result, or Tab to move through them.
          </p>
          <ul id={listId} className={styles.results} aria-label="Results" aria-live="polite">
            {results.map((result, index) => (
              <li key={`${result.section}-${result.title}`} className={styles.result} data-active={index === active}>
                <Link
                  to={result.to}
                  href={result.href}
                  onClick={close}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  {...(result.href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className={styles.resultTitle}>{result.title}</span>
                  <span className={styles.resultSection}>{result.section}</span>
                </Link>
              </li>
            ))}
            {!results.length && <li className={styles.empty}>No page matches “{query}”. Try the Docs menu.</li>}
          </ul>
          {!FULL_TEXT_SEARCH_AVAILABLE && <p className={styles.note}>Full documentation search is coming soon. For now, search finds the main pages of the site.</p>}
        </div>
      </dialog>
    </>
  );
}
