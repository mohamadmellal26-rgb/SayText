import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Bell,
  ChevronRight,
  Folder,
  PanelLeft,
  Search,
  Send,
  X,
} from 'lucide-react';
import styles from './StudioHeader.module.css';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface StudioHeaderProps {
  promoText?: string;
  promoMeta?: string;
  promoCtaLabel?: string;
  onPromoClick?: () => void;
  onToggleSidebar?: () => void;
  breadcrumbs?: BreadcrumbItem[];
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onOpenCommandPalette?: () => void;
  onFeedbackClick?: () => void;
  onDocsClick?: () => void;
  onAskClick?: () => void;
  onFolderClick?: () => void;
  onNotificationsClick?: () => void;
  unreadNotifications?: boolean;
  avatarSrc?: string;
  avatarAlt?: string;
  creditProgress?: number; // 0 to 100
  onAvatarClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function StudioHeader({
  promoText = 'Start with 30,000 credits for only $1',
  promoMeta = 'Ends January 12',
  promoCtaLabel = 'Subscribe',
  onPromoClick,
  onToggleSidebar,
  breadcrumbs = [{ label: 'Voices', href: '#voices' }, { label: 'My Voices' }],
  searchPlaceholder = 'Search everything...',
  searchValue,
  onSearchChange,
  onOpenCommandPalette,
  onFeedbackClick,
  onDocsClick,
  onAskClick,
  onFolderClick,
  onNotificationsClick,
  unreadNotifications = true,
  avatarSrc,
  avatarAlt = 'SayText workspace profile',
  creditProgress = 68,
  onAvatarClick,
  className = '',
  style,
}: StudioHeaderProps) {
  const [promoVisible, setPromoVisible] = useState(true);
  const [internalSearch, setInternalSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentSearch = searchValue !== undefined ? searchValue : internalSearch;
  const clampedProgress = Math.max(0, Math.min(100, creditProgress));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (onOpenCommandPalette) {
          onOpenCommandPalette();
        } else {
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCommandPalette]);

  const handleSearch = (val: string) => {
    if (searchValue === undefined) {
      setInternalSearch(val);
    }
    onSearchChange?.(val);
  };

  return (
    <div
      dir="ltr"
      className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
      style={style}
    >
      {promoVisible && (
        <div className={styles.promoBar}>
          <div className={styles.promoCenter}>
            <span className={styles.promoText}>{promoText}</span>
            {promoMeta && (
              <>
                <span className={styles.promoDivider} aria-hidden="true">
                  |
                </span>
                <span className={styles.promoMeta}>{promoMeta}</span>
              </>
            )}
            <button
              type="button"
              className={styles.promoBtn}
              onClick={onPromoClick}
            >
              {promoCtaLabel}
            </button>
          </div>

          <button
            type="button"
            className={styles.promoClose}
            aria-label="Dismiss announcement"
            onClick={() => setPromoVisible(false)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <header className={styles.topbar}>
        <div className={styles.leftGroup}>
          <button
            type="button"
            className={styles.iconGhostBtn}
            aria-label="Toggle sidebar"
            onClick={onToggleSidebar}
          >
            <PanelLeft size={17} />
          </button>

          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${crumb.label}-${idx}`} className={styles.crumbItem}>
                  {idx > 0 && (
                    <ChevronRight size={14} className={styles.crumbSep} aria-hidden="true" />
                  )}
                  {crumb.href && !isLast ? (
                    <a
                      href={crumb.href}
                      className={styles.crumbLink}
                      onClick={crumb.onClick}
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span
                      className={isLast ? styles.crumbCurrent : styles.crumbLink}
                      aria-current={isLast ? 'page' : undefined}
                    >
                      {crumb.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        </div>

        <div className={styles.searchBox}>
          <Search size={15} className={styles.searchIcon} aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            value={currentSearch}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className={styles.searchInput}
            aria-label={searchPlaceholder}
          />
          <button
            type="button"
            className={styles.kbdHint}
            aria-label="Command K search"
            onClick={() => onOpenCommandPalette?.()}
          >
            <kbd>⌘</kbd>
            <kbd>K</kbd>
          </button>
        </div>

        <div className={styles.rightGroup}>
          <button
            type="button"
            className={styles.pillBtn}
            onClick={onFeedbackClick}
          >
            Feedback
          </button>
          <button
            type="button"
            className={styles.pillBtn}
            onClick={onDocsClick}
          >
            Docs
          </button>
          <button
            type="button"
            className={styles.pillBtn}
            onClick={onAskClick}
          >
            <Send size={13} className={styles.askIcon} aria-hidden="true" />
            <span>Ask</span>
          </button>

          <button
            type="button"
            className={styles.squareBtn}
            aria-label="Projects folder"
            onClick={onFolderClick}
          >
            <Folder size={15} />
          </button>

          <button
            type="button"
            className={styles.squareBtn}
            aria-label="Notifications"
            onClick={onNotificationsClick}
          >
            <Bell size={15} />
            {unreadNotifications && <span className={styles.notifDot} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={styles.avatarRingBtn}
            aria-label="Account menu"
            style={{ '--progress': `${clampedProgress}%` } as CSSProperties}
            onClick={onAvatarClick}
          >
            <span className={styles.avatarInner}>
              {avatarSrc ? (
                <img src={avatarSrc} alt={avatarAlt} className={styles.avatarImg} />
              ) : (
                <span className={styles.avatarFallback}>ST</span>
              )}
            </span>
          </button>
        </div>
      </header>
    </div>
  );
}

export default StudioHeader;