import {useEffect, useRef, useState, type ReactNode} from 'react';
import {motion, useScroll, useSpring, useTransform} from 'motion/react';

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

interface BubbleHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  children: ReactNode;
  className?: string;
}

export function BubbleHeading({
  as: Tag = 'h2',
  children,
  className = '',
}: BubbleHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -24px 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`origin-bottom ${visible ? 'bubble-heading-visible' : 'bubble-heading-hidden'} ${className}`}
    >
      {children}
    </Tag>
  );
}

export function ScrollProgressBar() {
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{scaleX}}
      className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#182B52] via-[#C6A449] to-[#182B52]"
      aria-hidden="true"
    />
  );
}

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
}

export function RevealBlock({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealSectionProps) {
  const initialOffset =
    direction === 'up'
      ? {y: 28, x: 0}
      : direction === 'left'
        ? {x: -36, y: 0}
        : direction === 'right'
          ? {x: 36, y: 0}
          : {x: 0, y: 0};

  return (
    <motion.div
      initial={{opacity: 0, ...initialOffset}}
      whileInView={{opacity: 1, x: 0, y: 0}}
      viewport={{once: true, amount: 0.12}}
      transition={{duration: 0.65, delay, ease: EDITORIAL_EASE}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{once: true, amount: 0.08}}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.09,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: {opacity: 0, y: 26, scale: 0.985},
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {duration: 0.58, ease: EDITORIAL_EASE},
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={{y, scale: 1.12}}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

interface ArchitecturalMarqueeProps {
  items: string[];
  tone?: 'light' | 'gold' | 'navy';
}

export function ArchitecturalMarquee({items, tone = 'light'}: ArchitecturalMarqueeProps) {
  const trackItems = [...items, ...items, ...items, ...items];
  const bgClass =
    tone === 'gold'
      ? 'bg-[#C6A449] text-[#182B52] border-y border-[#182B52]/15'
      : tone === 'navy'
        ? 'bg-[#182B52] text-white border-y border-[#C6A449]/30'
        : 'bg-[#F4F6FA] text-[#182B52] border-y border-[#182B52]/12';
  const separatorClass = tone === 'gold' ? 'text-[#182B52]/40' : 'text-[#C6A449]';

  return (
    <div
      className={`marquee-wrapper overflow-hidden py-4 select-none ${bgClass}`}
      aria-hidden="true"
    >
      <div className="animate-mth-marquee items-center gap-12">
        {trackItems.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex shrink-0 items-center gap-12">
            <span className="font-display text-xs font-bold uppercase tracking-[0.22em] sm:text-sm whitespace-nowrap">
              {item}
            </span>
            <span className={`font-mono text-sm font-bold ${separatorClass}`}>◆</span>
          </div>
        ))}
      </div>
    </div>
  );
}
