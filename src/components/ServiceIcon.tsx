import { Flame, HeartHandshake, ShieldAlert, Stethoscope } from 'lucide-react';
import type { ServiceId } from '../types/emergency';

interface ServiceIconProps {
  id: ServiceId;
  className?: string;
  strokeWidth?: number;
}

export function ServiceIcon({ id, className = 'w-6 h-6', strokeWidth = 2.2 }: ServiceIconProps) {
  switch (id) {
    case 'police':
      return <ShieldAlert className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'fire':
      return <Flame className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'medical':
      return <Stethoscope className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'mental':
      return <HeartHandshake className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
