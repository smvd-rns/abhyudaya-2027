import {
  Brain,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  SunMedium,
} from 'lucide-react';
import type { CourseIconKey } from '../../data/matchlessGifts';

export function CourseIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: CourseIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'brain':
      return <Brain className={className} />;
    case 'heartHandshake':
      return <HeartHandshake className={className} />;
    case 'sunMedium':
      return <SunMedium className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'shieldCheck':
      return <ShieldCheck className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
  }
}
