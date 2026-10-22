export default function ErrorState({ title = "Something went wrong", message, onRetry }) {
  return (
    <div className="rounded-3xl border border-red-200 bg-white px-6 py-16 text-center">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
