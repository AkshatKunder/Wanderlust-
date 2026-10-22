import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice, listingAlt } from "../utils/format";
import StarRating from "../components/ui/StarRating";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ErrorState from "../components/ui/ErrorState";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmListing, setConfirmListing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingReviewId, setPendingReviewId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getListing(id);
      setListing(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .getListing(id)
      .then((data) => {
        if (!cancelled) {
          setListing(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const isOwner = user && listing?.owner?.id === user.id;

  async function handleDeleteListing() {
    setDeleting(true);
    try {
      await api.deleteListing(id);
      toast.success("Listing deleted.");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
      setConfirmListing(false);
    }
  }

  async function handleReview(event) {
    event.preventDefault();
    setReviewError("");
    if (!rating || rating < 1) {
      setReviewError("Choose a rating from 1 to 5.");
      return;
    }
    if (!comment.trim()) {
      setReviewError("Please add a short comment.");
      return;
    }
    setSubmitting(true);
    try {
      const data = await api.createReview(id, { rating, comment: comment.trim() });
      setListing(data);
      setComment("");
      setRating(5);
      toast.success("Review published.");
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteReview() {
    if (!pendingReviewId) {
      return;
    }
    setDeleting(true);
    try {
      const data = await api.deleteReview(id, pendingReviewId);
      setListing(data);
      toast.success("Review deleted.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
      setPendingReviewId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-[28rem] animate-pulse rounded-[2rem] bg-sand" />
        <div className="h-8 w-1/2 animate-pulse rounded bg-sand" />
        <div className="h-24 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  }

  if (error || !listing) {
    return <ErrorState message={error || "Listing not found."} onRetry={load} />;
  }

  return (
    <article className="space-y-8">
      <div className="overflow-hidden rounded-[2rem] bg-sand">
        <img
          src={listing.image?.url}
          alt={listingAlt(listing)}
          className="h-[22rem] w-full object-cover md:h-[32rem]"
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted">
            {listing.category}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">{listing.title}</h1>
          <p className="mt-2 flex items-center gap-1 text-muted">
            <MapPin className="h-4 w-4" />
            {listing.location}, {listing.country}
          </p>
          <p className="mt-4 leading-7 text-ink">{listing.description}</p>
          <p className="mt-6 text-sm text-muted">
            Hosted by <span className="font-medium text-ink">{listing.owner?.username || "a Wanderlust host"}</span>
          </p>
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-card p-6 shadow-[0_8px_30px_rgba(28,25,23,0.05)]">
          <p className="text-2xl font-semibold text-ink">
            {formatPrice(listing.price)}
            <span className="text-base font-normal text-muted"> / night</span>
          </p>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted">
            <StarRating value={listing.avgRating} readOnly size="sm" />
            {listing.reviewCount ? `${listing.avgRating} · ${listing.reviewCount} reviews` : "No reviews yet"}
          </div>
          {isOwner ? (
            <div className="mt-6 flex gap-2">
              <Link
                to={`/listings/${listing.id}/edit`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium hover:bg-sand"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmListing(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          ) : null}
        </aside>
      </div>

      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="text-xl font-semibold">Guest reviews</h2>
          <div className="mt-4 space-y-4">
            {listing.reviews?.length ? (
              listing.reviews.map((review) => (
                <div key={review.id} className="rounded-3xl border border-line bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">@{review.author?.username || "guest"}</p>
                      <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                    </div>
                    <StarRating value={review.rating} readOnly size="sm" />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-ink">{review.comment}</p>
                  {user && review.author?.id === user.id ? (
                    <button
                      type="button"
                      onClick={() => setPendingReviewId(review.id)}
                      className="mt-3 text-sm font-medium text-accent hover:underline"
                    >
                      Delete review
                    </button>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="text-muted">No reviews yet. Be the first to share a stay note.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-sand p-6">
          {user ? (
            <form onSubmit={handleReview} className="space-y-4">
              <h2 className="text-lg font-semibold">Leave a review</h2>
              <StarRating value={rating} onChange={setRating} />
              <div>
                <label htmlFor="comment" className="mb-1 block text-sm font-medium">
                  Comment
                </label>
                <textarea
                  id="comment"
                  rows="4"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="w-full rounded-2xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              {reviewError ? <p className="text-sm text-red-700">{reviewError}</p> : null}
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {submitting ? "Publishing..." : "Publish review"}
              </button>
            </form>
          ) : (
            <div>
              <h2 className="text-lg font-semibold">Want to leave a review?</h2>
              <p className="mt-2 text-sm text-muted">Sign in to share your experience with this stay.</p>
              <Link
                to="/login"
                state={{ from: { pathname: `/listings/${listing.id}` } }}
                className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
              >
                Sign in
              </Link>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmListing}
        title="Delete this listing?"
        message="This stay will be removed for everyone. This cannot be undone."
        onClose={() => setConfirmListing(false)}
        onConfirm={handleDeleteListing}
        busy={deleting}
      />
      <ConfirmDialog
        open={Boolean(pendingReviewId)}
        title="Delete this review?"
        message="Your review will be permanently removed."
        onClose={() => setPendingReviewId(null)}
        onConfirm={handleDeleteReview}
        busy={deleting}
      />
    </article>
  );
}
