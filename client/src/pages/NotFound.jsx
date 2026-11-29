import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";
import EmptyState from "../components/ui/EmptyState";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <EmptyState
      title="Page not found"
      message="That trail does not exist. Head back to explore stays."
      action={
        <Link to="/" className="btn btn-primary">
          Explore stays
        </Link>
      }
    />
  );
}
