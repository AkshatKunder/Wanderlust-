import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Pencil, Share2, Star, Trash2 } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice, listingAlt } from "../utils/format";
import { CATEGORIES } from "../data/categories";
import { usePageTitle } from "../hooks/usePageTitle";
import Photo from "../components/ui/Photo";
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

  usePageTitle(listing?.title);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied.");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        toast.error("Could not share this stay.");
      }
    }
  }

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
      <div className="mb-4 flex items-center justify-between">
        <Link to="/" className="btn -ml-4 text-muted hover:bg-sand hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          All stays
        </Link>
        <button type="button" onClick={share} className="btn btn-ghost">
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>
      <div className="overflow-hidden rounded-[2rem] bg-sand">
        <Photo
          eager
          width={1600}
          src={listing.image?.url}
          alt={listingAlt(listing)}
          className="h-72 w-full md:h-[30rem]"
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <span className="rounded-full bg-sand px-3 py-1 text-sm font-semibold text-accent">
            {CATEGORIES.find((item) => item.id === listing.category)?.label || listing.category}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight break-words md:text-4xl">{listing.title}</h1>
          <p className="mt-2 flex items-center gap-1 text-muted">
            <MapPin className="h-4 w-4" />
            {listing.location}, {listing.country}
          </p>
          <p className="mt-6 max-w-prose leading-7 whitespace-pre-line break-words">{listing.description}</p>
          <div className="mt-8 flex items-center gap-3 border-t border-line pt-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-lg font-bold text-accent uppercase" aria-hidden="true">
              {(listing.owner?.username || "W").charAt(0)}
            </span>
            <p className="min-w-0">
              <span className="block text-sm text-muted">Hosted by</span>
              <span className="block truncate font-semibold">{listing.owner?.username || "a Wanderlust host"}</span>
            </p>
          </div>
        </div>

        <aside className="panel h-fit p-6 lg:sticky lg:top-24">
          <p className="text-3xl font-bold">
            {formatPrice(listing.price)}
            <span className="text-base font-normal text-muted"> / night</span>
          </p>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Star className={`h-4 w-4 ${listing.reviewCount ? "fill-amber-400 text-amber-400" : ""}`} />
            {listing.reviewCount
              ? `${listing.avgRating} · ${listing.reviewCount} ${listing.reviewCount === 1 ? "review" : "reviews"}`
              : "No reviews yet"}
          </div>
          {isOwner ? (
            <div className="mt-6 flex gap-2">
              <Link
                to={`/listings/${listing.id}/edit`}
                className="btn btn-ghost flex-1"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmListing(true)}
                className="btn btn-primary flex-1"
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
          <h2 className="text-2xl font-bold tracking-tight">Guest reviews</h2>
          <div className="mt-4 space-y-4">
            {listing.reviews?.length ? (
              listing.reviews.map((review) => (
                <div key={review.id} className="panel p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">@{review.author?.username || "guest"}</p>
                      <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                    </div>
                    <StarRating value={review.rating} readOnly size="sm" />
                  </div>
                  <p className="mt-3 text-sm leading-6 break-words">{review.comment}</p>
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

        <div className="h-fit rounded-3xl bg-sand p-6">
          {user ? (
            <form noValidate onSubmit={handleReview} className="space-y-4">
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
                  className="field"
                />
              </div>
              {reviewError ? <p role="alert" className="text-sm text-danger">{reviewError}</p> : null}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full"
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
                className="btn btn-primary mt-4"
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
