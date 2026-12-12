import React from 'react';
import { cn } from './styles';

interface AppAtmosphereProps {
  tone?: 'student' | 'owner';
  className?: string;
}

/**
 * Decorative, GPU-friendly atmosphere shared by the authenticated apps.
 * It deliberately contains no pointer or scroll listeners: motion is CSS-only,
 * pauses while scrolling, and is removed for reduced-motion / coarse pointers.
 */
export const AppAtmosphere: React.FC<AppAtmosphereProps> = ({ tone = 'student', className }) => (
  <div aria-hidden="true" className={cn('app-atmosphere', `app-atmosphere--${tone}`, className)}>
    <span className="app-atmosphere__grid" />
    <span className="app-atmosphere__orb app-atmosphere__orb--one" />
    <span className="app-atmosphere__orb app-atmosphere__orb--two" />
    <span className="app-atmosphere__orb app-atmosphere__orb--three" />
    <span className="app-atmosphere__glow" />
  </div>
);
