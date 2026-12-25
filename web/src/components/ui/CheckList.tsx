// [ui] Reusable feature checklist with check_circle icons

import { MaterialIcon } from './Icons';

interface CheckListProps {
  items: string[];
  accent?: 'primary' | 'emerald';
  className?: string;
}

/**
 * Bulleted feature checklist using Material check_circle icons.
 */
export function CheckList({
  items,
  accent = 'primary',
  className = '',
}: CheckListProps) {
  const iconColor = accent === 'emerald' ? 'text-emerald' : 'text-primary';

  return (
    <ul className={`flex flex-col gap-3 font-body font-semibold text-body-md text-on-surface ${className}`.trim()}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-gutter-sm">
          <MaterialIcon
            name="check_circle"
            className={`text-[18px] shrink-0 mt-0.5 ${iconColor}`}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
