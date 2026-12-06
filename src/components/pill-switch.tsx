'use client';

import { SegmentedControl, SegmentedControlItem } from './ui/coss/segmented-control';
import './pill-switch.css';

export function PillSwitch<T extends string>({ label, value, items, onChange }: {
  label: string;
  value: T;
  items: readonly { value: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
}) {
  return <SegmentedControl className="detail-pills" role="group" aria-label={label}>
    {items.map(item => <SegmentedControlItem key={item.value} size="sm"
      disabled={item.disabled} aria-pressed={item.value === value} data-pressed={item.value === value || undefined}
      onClick={() => onChange(item.value)}>{item.label}</SegmentedControlItem>)}
  </SegmentedControl>;
}
