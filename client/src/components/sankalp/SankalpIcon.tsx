import {
  Droplets,
  Flag,
  Heart,
  HeartHandshake,
  Home,
  MapPin,
  Sparkles,
  Sprout,
  Trees,
} from 'lucide-react';
import type { SankalpIconKey } from '../../data/sankalps';

const ICON_MAP = {
  droplets: Droplets,
  trees: Trees,
  helping: HeartHandshake,
  local: Flag,
  india: MapPin,
  healthy: Heart,
  yoga: Sparkles,
  farming: Sprout,
  clean: Home,
};

export function SankalpIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: SankalpIconKey;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] || Sparkles;
  return <Icon className={className} />;
}
