export function EmptyState({
  message,
  detail,
}: {
  message: string;
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p>{message}</p>
      <p className="text-foreground-muted">{detail}</p>
    </div>
  );
}
