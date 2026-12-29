type ModulePlaceholderProps = {
  title: string;
  description: string;
};

export function ModulePlaceholder({ title, description }: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
      <div className="mt-6 rounded-xl border border-dashed border-line bg-card px-6 py-12 text-center">
        <p className="text-sm font-medium text-ink">No records connected yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          This view will read the same compliance records as the dashboard once the database is
          connected.
        </p>
      </div>
    </div>
  );
}
