import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function Field({ label, error, as: Control = "input", className = "", children, ...props }) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = props.type === "password";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <Control
          {...props}
          id={id}
          type={isPassword && revealed ? "text" : props.type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`field ${isPassword ? "pr-13" : ""}`}
        >
          {children}
        </Control>
        {isPassword ? (
          <button
            type="button"
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
            onClick={() => setRevealed((current) => !current)}
            aria-label={revealed ? "Hide password" : "Show password"}
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : null}
      </div>
      {error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
