import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import styles from './Header.module.css';

export interface NavChildItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChildItem[];
}

export interface HeaderProps {
  brandName?: string;
  promoText?: string;
  promoMeta?: string;
  promoCtaLabel?: string;
  onPromoClick?: () => void;
  navItems?: NavItem[];
  secondaryActionLabel?: string;
  primaryActionLabel?: string;
  onSecondaryClick?: () => void;
  onPrimaryClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  {
    label: 'Products',
    href: '#products',
    children: [
      { label: 'Text to Speech', href: '#tts' },
      { label: 'Voice Cloning', href: '#cloning' },
      { label: 'Sound Lab', href: '#lab' },
    ],
  },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Developers', href: '#developers' },
  { label: 'Research', href: '#research' },
  { label: 'Company', href: '#company' },
  { label: 'Enterprise', href: '#enterprise' },
  { label: 'Pricing', href: '#pricing' },
];

export function Header({
  brandName = 'SayText',
  promoText = 'Get your first month for only $1',
  promoMeta = 'Ends January 12',
  promoCtaLabel = 'Subscribe',
  onPromoClick,
  navItems = DEFAULT_NAV_ITEMS,
  secondaryActionLabel = 'Contact sales',
  primaryActionLabel = 'Log in',
  onSecondaryClick,
  onPrimaryClick,
  className = '',
  style,
}: HeaderProps) {
  const [promoVisible, setPromoVisible] = useState(true);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth > 960) {
        setMobileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setMobileOpen(false);
  };

  const handleSecondaryAction = () => {
    closeAllMenus();
    onSecondaryClick?.();
  };

  const handlePrimaryAction = () => {
    closeAllMenus();
    onPrimaryClick?.();
  };

  return (
    <div
      ref={wrapperRef}
      dir="ltr"
      className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
      style={style}
    >
      {promoVisible && (
        <div className={styles.promoBar}>
          <div className={styles.promoInner}>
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
              onClick={() => {
                onPromoClick?.();
                setPromoVisible(false);
              }}
            >
              {promoCtaLabel}
            </button>
          </div>
        </div>
      )}

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="#top" className={styles.brand} onClick={closeAllMenus}>
            <span className={styles.brandName}>{brandName}</span>
          </a>

          <nav className={styles.nav} aria-label="Primary navigation">
            {navItems.map((item) => {
              const children = item.children ?? [];
              const hasChildren = children.length > 0;
              const isOpen = openDropdown === item.label;

              if (!hasChildren) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={styles.navLink}
                    onClick={() => setOpenDropdown(null)}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <div key={item.label} className={styles.dropdownWrap}>
                  <button
                    type="button"
                    className={styles.navLink}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                  >
                    <span>{item.label}</span>
                    <ChevronDown size={14} />
                  </button>

                  {isOpen && (
                    <div className={styles.dropdownMenu} role="menu">
                      {children.map((child) => (
                        <a
                          key={child.label}
                          href={child.href}
                          role="menuitem"
                          className={styles.dropdownItem}
                          onClick={() => setOpenDropdown(null)}
                        >
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={handleSecondaryAction}
            >
              {secondaryActionLabel}
            </button>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handlePrimaryAction}
            >
              {primaryActionLabel}
            </button>

            <button
              type="button"
              className={styles.mobileBtn}
              aria-expanded={mobileOpen}
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className={styles.mobileDrawer} aria-label="Mobile navigation">
            {navItems.map((item) => (
              <div key={item.label} className={styles.mobileGroup}>
                <a
                  href={item.href}
                  className={styles.mobileLink}
                  onClick={closeAllMenus}
                >
                  {item.label}
                </a>
                {item.children?.map((child) => (
                  <a
                    key={child.label}
                    href={child.href}
                    className={styles.mobileSubLink}
                    onClick={closeAllMenus}
                  >
                    {child.label}
                  </a>
                ))}
              </div>
            ))}

            <div className={styles.mobileActions}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleSecondaryAction}
              >
                {secondaryActionLabel}
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handlePrimaryAction}
              >
                {primaryActionLabel}
              </button>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}

export default Header;