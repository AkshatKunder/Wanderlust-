export default function ErrorState({ title = "Something went wrong", message, onRetry }) {
  return (
    <div className="panel px-6 py-16 text-center">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-primary mt-6"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
