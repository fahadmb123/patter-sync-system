import logoMark from '../../assets/logo-mark.png';

interface IconProps {
  className?: string;
}

interface MaterialIconProps {
  name: string;
  className?: string;
}

export function BrandMarkIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <img
      src={logoMark}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} object-contain select-none`}
    />
  );
}

export function MaterialIcon({ name, className = 'text-[18px]' }: MaterialIconProps) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
