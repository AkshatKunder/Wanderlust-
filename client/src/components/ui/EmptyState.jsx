export default function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-sand/60 px-6 py-16 text-center">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{message}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
