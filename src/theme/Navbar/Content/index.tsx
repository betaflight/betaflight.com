import React, { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import NavbarMobileSidebarToggle from '@theme/Navbar/MobileSidebar/Toggle';
import SearchBar from '@theme/SearchBar';
import navigation from '@site/src/data/navigation.json';
import { GitHubIcon } from '@site/src/components/bf/Icons';
import styles from './styles.module.css';

type NavLink = { label: string; description?: string; to?: string; href?: string };
type NavGroup = { title: string; links: NavLink[] };
type NavMenu = { label: string; intro: string; groups: NavGroup[] };

const menus = navigation.menus as NavMenu[];

function MenuLink({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  const external = Boolean(link.href);
  return (
    <Link className={styles.menuLink} to={link.to} href={link.href} onClick={onNavigate} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className={styles.menuLinkLabel}>
        {link.label}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
      {link.description && <span className={styles.menuLinkDescription}>{link.description}</span>}
    </Link>
  );
}

function MegaMenus() {
  const [open, setOpen] = useState<number | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const location = useLocation();

  const close = useCallback(() => setOpen(null), []);

  useEffect(close, [location.pathname, location.hash, close]);

  useEffect(() => {
    if (open === null) {
      return undefined;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        triggerRefs.current[open]?.focus();
        close();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open, close]);

  const hoverOpen = (index: number) => (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') {
      return;
    }
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(index), open === null ? 120 : 0);
  };

  const hoverClose = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') {
      return;
    }
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(close, 220);
  };

  return (
    <div
      ref={rootRef}
      className={styles.menus}
      onPointerLeave={hoverClose}
      onPointerEnter={() => clearTimeout(hoverTimer.current)}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          close();
        }
      }}
    >
      <ul className={styles.triggers}>
        {menus.map((menu, index) => (
          <li key={menu.label}>
            <button
              ref={(el) => {
                triggerRefs.current[index] = el;
              }}
              type="button"
              className={clsx(styles.trigger, open === index && styles.triggerOpen)}
              aria-expanded={open === index}
              aria-controls={`${baseId}-${index}`}
              onClick={() => setOpen(open === index ? null : index)}
              onPointerEnter={hoverOpen(index)}
            >
              {menu.label}
              <svg className={styles.chevron} viewBox="0 0 10 6" aria-hidden="true">
                <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <div id={`${baseId}-${index}`} className={clsx(styles.panel, open === index && styles.panelOpen)} hidden={open !== index}>
              <div className={styles.panelInner}>
                <div className={styles.panelIntro}>
                  <p className={styles.panelTitle}>{menu.label}</p>
                  <p className={styles.panelText}>{menu.intro}</p>
                </div>
                {menu.groups.map((group, groupIndex) => (
                  <div key={group.title} className={styles.panelGroup}>
                    <p className={styles.groupTitle} id={`${baseId}-${index}-${groupIndex}`}>
                      {group.title}
                    </p>
                    <ul aria-labelledby={`${baseId}-${index}-${groupIndex}`}>
                      {group.links.map((link) => (
                        <li key={link.label}>
                          <MenuLink link={link} onNavigate={close} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function NavbarContent(): ReactNode {
  const mobileSidebar = useNavbarMobileSidebar();
  const logo = useBaseUrl('/img/betaflight/wordmark_dark.svg');

  return (
    <div className={clsx('navbar__inner', styles.inner)}>
      <div className={styles.left}>
        {!mobileSidebar.disabled && <NavbarMobileSidebarToggle />}
        <Link to="/" className={styles.brand} aria-label="Betaflight home">
          <img src={logo} alt="" width={162} height={18} />
        </Link>
        <MegaMenus />
      </div>
      <div className={styles.right}>
        <SearchBar />
        <a className={styles.iconLink} href={navigation.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="Betaflight on GitHub (opens in a new tab)">
          <GitHubIcon />
        </a>
        <a className={clsx('bf-button', 'bf-button--primary', 'bf-button--sm', styles.launch)} href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
          <span className={styles.launchLong}>Launch Betaflight App</span>
          <span className={styles.launchShort}>Launch App</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
