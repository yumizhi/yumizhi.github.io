'use client';

// Adapted from the MIT-licensed CupertinoUI macOS Select registry component.
import { LensRefraction, type LensScene } from './glass-optics';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';

type Option = { value: string; label: string };

export function GlassChoice({ label, value, items, onChange, icon: Icon, scene }: {
  label: string;
  value: string;
  items: Option[];
  onChange: (value: string) => void;
  icon?: LucideIcon;
  scene?: LensScene;
}) {
  const current = items.find(item => item.value === value);
  return (
    <Select.Root modal={false} items={items} value={value} onValueChange={next => { if (next !== null) onChange(next); }}>
      <Select.Trigger className="reader-glass glass-trigger" data-photo-glass={scene ? "" : undefined} aria-label={`${label}, ${current?.label ?? value}`}>
        <LensRefraction scene={scene} />
        {Icon && <Icon size={16} aria-hidden="true" />}
        <Select.Value />
        <Select.Icon className="glass-chevron"><ChevronDown size={13} /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="glass-positioner" alignItemWithTrigger={false} side="bottom" sideOffset={6} align="start">
          <Select.Popup className="reader-glass glass-menu" data-photo-glass={scene ? "" : undefined}>
            {scene && <LensRefraction scene={scene} />}
            <Select.List aria-label={label}>
              {items.map(item => (
                <Select.Item key={item.value} value={item.value} className="glass-option">
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator><Check size={15} aria-hidden="true" /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
