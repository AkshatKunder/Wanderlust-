import { Link } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";

export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      message="That trail does not exist. Head back to explore stays."
      action={
        <Link to="/" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white">
          Explore stays
        </Link>
      }
    />
  );
}
