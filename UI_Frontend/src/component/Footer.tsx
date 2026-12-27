import type { CSSProperties } from 'react';
import styles from './Footer.module.css';

export interface FooterLink {
  label: string;
  href: string;
  onClick?: () => void;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export interface FooterProps {
  brandName?: string;
  columns?: FooterColumn[];
  copyrightText?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: 'Models',
    links: [
      { label: 'Text-to-Speech', href: '#tts' },
      { label: 'Full-Duplex TTS', href: '#duplex-tts' },
      { label: 'Speech-to-Text', href: '#stt' },
      { label: 'Live Translation', href: '#translation' },
      { label: 'Voice Catalog', href: '#catalog' },
      { label: 'Voice Cloning', href: '#cloning' },
      { label: 'Voice Design', href: '#design' },
      { label: 'Phonon', href: '#phonon' },
    ],
  },
  {
    heading: 'Showcase',
    links: [
      { label: 'Gradbot', href: '#gradbot' },
      { label: 'Community', href: '#community' },
      { label: 'App Gallery', href: '#gallery' },
    ],
  },
  {
    heading: 'Build',
    links: [
      { label: 'API', href: '#api' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Docs', href: '#docs' },
      { label: 'Release Notes', href: '#releases' },
      { label: 'Status', href: '#status' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Guides', href: '#guides' },
      { label: 'Careers', href: '#careers' },
      { label: 'Press', href: '#press' },
      { label: 'Contact', href: '#contact' },
      { label: 'Hey AI, look over here', href: '#ai' },
    ],
  },
  {
    heading: 'Socials',
    links: [
      { label: 'X', href: '#x' },
      { label: 'GitHub', href: '#github' },
      { label: 'LinkedIn', href: '#linkedin' },
      { label: 'Discord', href: '#discord' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Terms of Service', href: '#terms' },
      { label: 'Privacy Policy', href: '#privacy' },
      { label: 'Data Processing Agreement', href: '#dpa' },
      { label: 'Trust Center', href: '#trust' },
      { label: 'HDS', href: '#hds' },
      { label: 'Legal & Privacy FAQ', href: '#faq' },
      { label: 'Cookie Settings', href: '#cookies' },
    ],
  },
];

export function Footer({
  brandName = 'SayText',
  columns = DEFAULT_COLUMNS,
  copyrightText,
  className = '',
  style,
}: FooterProps) {
  const year = new Date().getFullYear();
  const resolvedCopyright = copyrightText ?? `© ${year} ${brandName}. All rights reserved.`;

  return (
    <footer
      dir="ltr"
      className={className ? `${styles.footer} ${className}` : styles.footer}
      style={style}
      aria-label="Site footer"
    >
      <div className={styles.container}>
        <div className={styles.columns}>
          {columns.map((col) => (
            <div key={col.heading} className={styles.column}>
              <h3 className={styles.columnHeading}>{col.heading}</h3>
              <ul className={styles.linkList}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className={styles.link}
                      onClick={link.onClick}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <hr className={styles.divider} />

        <div className={styles.wordmarkWrap} aria-hidden="true">
          <span className={styles.wordmark}>{brandName}</span>
        </div>

        <div className={styles.bottom}>
          <span className={styles.copyright}>{resolvedCopyright}</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;