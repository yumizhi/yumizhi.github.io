'use client';

import { useMaterial } from './liquid-glass/use-material';
import type { ReactNode } from 'react';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/coss/segmented-control';

export function FilterTabs({ value, onChange, options, label, surface = 'inline', className = '' }: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: ReactNode }[];
  label: string;
  className?: string;
  surface?: 'inline' | 'overlay' | 'grouped';
}) {
  const kit = useMaterial(surface !== 'overlay');
  return (
    <SegmentedControl
      className={`site-segments ${surface === 'overlay' ? 'reader-glass media-glass' : surface + '-segments'} ${className}`}
      lens={kit && <kit.GlassLens value={value}/>}
      data-glass-selection={kit ? undefined : ""}
      data-glass-scrub=""
      data-media-lens={surface === 'overlay' ? '' : undefined}
      render={
        <ToggleGroup
          value={[value]}
          onValueChange={([next]) => { if (next) onChange(next); }}
          aria-label={label}
        />
      }
    >
      {options.map(option => (
        <SegmentedControlItem
          key={option.value}
          render={<Toggle value={option.value} />}
        >
          {kit && option.value === value && <span aria-hidden="true" data-glass-highlight="" />}
          <span className="segment-label">{option.label}</span>
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
