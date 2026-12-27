import { useEffect, useRef, useState } from 'react';
import styles from './PricingSection.module.css';

export interface PricingTier {
  id: string;
  tier: string;
  monthlyPrice: string;
  yearlyPrice: string;
  creditsMonthly: string;
  creditsYearly: string;
  hoursMonthly: string;
  hoursYearly: string;
  concurrency: string;
  featured?: boolean;
  badge?: string;
  imageSrc?: string;
}

export interface PricingSectionProps {
  brandName?: string;
  tiers?: PricingTier[];
  featuredBustSrc?: string;
  onGetStarted?: (tier: PricingTier, billing: 'monthly' | 'yearly') => void;
  onSeeFullPricing?: () => void;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: 'free',
    tier: 'Free Tier',
    monthlyPrice: 'Free',
    yearlyPrice: 'Free',
    creditsMonthly: '20,000 credits',
    creditsYearly: '240,000 credits',
    hoursMonthly: '0.4hrs',
    hoursYearly: '4.8hrs',
    concurrency: '2 concurrency',
  },
  {
    id: 'xs',
    tier: 'XS',
    monthlyPrice: '9$',
    yearlyPrice: '7$',
    creditsMonthly: '180,000 credits',
    creditsYearly: '2,160,000 credits',
    hoursMonthly: '4hrs',
    hoursYearly: '48hrs',
    concurrency: '5 concurrency',
  },
  {
    id: 's',
    tier: 'S',
    monthlyPrice: '39$',
    yearlyPrice: '32$',
    creditsMonthly: '1,000,000 credits',
    creditsYearly: '12,000,000 credits',
    hoursMonthly: '22hrs',
    hoursYearly: '264hrs',
    concurrency: '10 concurrency',
    featured: true,
    badge: '[2]',
  },
  {
    id: 'm',
    tier: 'M',
    monthlyPrice: '299$',
    yearlyPrice: '249$',
    creditsMonthly: '8,000,000 credits',
    creditsYearly: '96,000,000 credits',
    hoursMonthly: '178hrs',
    hoursYearly: '2,136hrs',
    concurrency: '15 concurrency',
  },
  {
    id: 'l',
    tier: 'L',
    monthlyPrice: '800$',
    yearlyPrice: '666$',
    creditsMonthly: '22,000,000 credits',
    creditsYearly: '264,000,000 credits',
    hoursMonthly: '489hrs',
    hoursYearly: '5,868hrs',
    concurrency: '20 concurrency',
  },
  {
    id: 'custom',
    tier: 'Custom',
    monthlyPrice: '?',
    yearlyPrice: '?',
    creditsMonthly: 'Unlimited',
    creditsYearly: 'Unlimited',
    hoursMonthly: 'Unlimited',
    hoursYearly: 'Unlimited',
    concurrency: 'Custom',
  },
];

interface CardArtCanvasProps {
  seed: number;
  variant: 'wave-band' | 'arch' | 'bust-overlay' | 'ribbon';
  bustSrc?: string;
}

function CardArtCanvas({ seed, variant, bustSrc }: CardArtCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 280;
    const height = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let bustImg: HTMLImageElement | null = null;
    if (variant === 'bust-overlay' && bustSrc) {
      const img = new Image();
      img.src = bustSrc;
      img.onload = () => {
        bustImg = img;
      };
    }

    let rafId = 0;
    const originX = 178;
    const originY = 84;

    const dots = Array.from({ length: 420 }, (_, i) => {
      const t = i / 420;
      const jitter = Math.sin(i * 12.9898 + seed * 78.233) * 0.5 + 0.5;
      const size = 1.1 + ((i * 7) % 3) * 0.55;

      // اتجاه شعاعي ثابت (زاوية + مسافة أساسية) للتمثال (S)
      const angle = t * Math.PI * 1.45 - 0.6;
      const baseRad = 42 + jitter * 36;
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle) * 0.92;

      return {
        t,
        jitter,
        size,
        baseRad,
        dirX,
        dirY,
        phase: (i * 0.37) % (Math.PI * 2),
      };
    });

    const render = (now: number) => {
      const time = now * 0.0006;
      ctx.clearRect(0, 0, width, height);

      if (variant === 'bust-overlay' && bustImg) {
        ctx.drawImage(bustImg, 0, 0, width, height);
      }

      // موجة دخول وخروج شعاعية (من الداخل للخارج ثم العودة)
      const radialPulse = Math.sin(now * 0.0022) * 14;

      for (const d of dots) {
        if (variant === 'bust-overlay') {
          const localWave = radialPulse + Math.sin(now * 0.0022 - d.baseRad * 0.08) * 5;
          const rad = Math.max(14, d.baseRad + localWave);
          const x = originX + d.dirX * rad;
          const y = originY + d.dirY * rad;

          ctx.fillStyle = 'rgba(96, 165, 250, 0.88)';
          ctx.beginPath();
          ctx.arc(x, y, d.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const u = (d.t + time * 0.06) % 1;
        let x = u * width;
        let y = 0;

        if (variant === 'wave-band') {
          y = 54 + Math.sin(u * Math.PI * 2 + seed) * 20 + (d.jitter - 0.5) * 34;
        } else if (variant === 'arch') {
          y = 128 - Math.sin(u * Math.PI) * 86 + (d.jitter - 0.5) * 28;
        } else {
          x = 46 + Math.cos(u * Math.PI * 2 + seed) * 34 + (d.jitter - 0.5) * 24;
          y = u * height;
        }

        ctx.fillStyle = 'rgba(59, 130, 246, 0.68)';
        ctx.beginPath();
        ctx.arc(x, y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [seed, variant, bustSrc]);

  return <canvas ref={canvasRef} className={styles.artCanvas} aria-hidden="true" />;
}

export function PricingSection({
  tiers = DEFAULT_TIERS,
  featuredBustSrc,
  onGetStarted,
  onSeeFullPricing,
}: PricingSectionProps) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedId, setSelectedId] = useState<string>('s');

  const getVariant = (tier: PricingTier, index: number): CardArtCanvasProps['variant'] => {
    if (tier.featured) return 'bust-overlay';
    if (index % 3 === 0) return 'wave-band';
    if (index % 3 === 1) return 'arch';
    return 'ribbon';
  };

  return (
    <section className={styles.section} dir="ltr" aria-labelledby="pricing-heading">
      <div className={styles.container}>
        <h2 id="pricing-heading" className={styles.heading}>
          <span className={styles.headingMuted}>Predictable</span>
          <br />
          <span>and scalable pricing</span>
        </h2>

        <div className={styles.toggleWrap} role="group" aria-label="Billing cycle">
          <button
            type="button"
            className={`${styles.toggleBtn} ${billing === 'monthly' ? styles.toggleActive : ''}`}
            aria-pressed={billing === 'monthly'}
            onClick={() => setBilling('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={`${styles.toggleBtn} ${billing === 'yearly' ? styles.toggleActive : ''}`}
            aria-pressed={billing === 'yearly'}
            onClick={() => setBilling('yearly')}
          >
            Yearly (save 2 months)
          </button>
        </div>

        <div className={styles.grid}>
          {tiers.map((tier, index) => {
            const isSelected = tier.id === selectedId;
            const price = billing === 'monthly' ? tier.monthlyPrice : tier.yearlyPrice;
            const credits = billing === 'monthly' ? tier.creditsMonthly : tier.creditsYearly;
            const hours = billing === 'monthly' ? tier.hoursMonthly : tier.hoursYearly;

            return (
              <article
                key={tier.id}
                className={`${styles.card} ${tier.featured ? styles.cardFeatured : ''} ${
                  isSelected ? styles.cardSelected : ''
                }`}
                onClick={() => setSelectedId(tier.id)}
              >
                <div className={styles.cardVisual}>
                  <CardArtCanvas
                    seed={index + 1.7}
                    variant={getVariant(tier, index)}
                    bustSrc={tier.imageSrc ?? featuredBustSrc}
                  />
                  {tier.badge && <span className={styles.badge}>{tier.badge}</span>}
                  <div className={styles.visualFade} />
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.tierName}>{tier.tier}</div>
                  <div className={styles.priceRow}>
                    <span className={styles.price}>{price}</span>
                    {price !== 'Free' && price !== '?' && (
                      <span className={styles.perMonth}>/month</span>
                    )}
                  </div>
                </div>

                <dl className={styles.specs}>
                  <div className={styles.specRow}>
                    <dt className="sr-only">Credits</dt>
                    <dd>{credits}</dd>
                  </div>
                  <div className={styles.specRow}>
                    <dt className="sr-only">Audio hours</dt>
                    <dd>{hours}</dd>
                  </div>
                  <div className={styles.specRow}>
                    <dt className="sr-only">Concurrency</dt>
                    <dd>{tier.concurrency}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>

        <div className={styles.ctaGroup}>
          <button
            type="button"
            className={styles.primaryCta}
            onClick={() => {
              const active = tiers.find((t) => t.id === selectedId) ?? tiers[2] ?? tiers[0];
              onGetStarted?.(active, billing);
            }}
          >
            Get started
          </button>

          <button
            type="button"
            className={styles.secondaryCta}
            onClick={onSeeFullPricing}
          >
            See full pricing
          </button>
        </div>
      </div>
    </section>
  );
}

export default PricingSection;