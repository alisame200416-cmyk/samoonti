interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-9 h-9' }: BrandMarkProps) {
  return (
    <img
      src="/samoonti-logo.png?v=3"
      alt=""
      aria-hidden="true"
      className={`${className} object-contain shrink-0`}
    />
  );
}
