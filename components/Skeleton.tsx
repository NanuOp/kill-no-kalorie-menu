export function Skeleton({
  className = "",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`animate-pulse rounded-md ${dark ? "bg-paper/10" : "bg-ink/10"} ${className}`}
    />
  );
}
