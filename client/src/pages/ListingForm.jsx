import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import ImageUploader from "../components/ui/ImageUploader";
import ErrorState from "../components/ui/ErrorState";
import { CATEGORIES } from "../data/categories";

const empty = {
  title: "",
  description: "",
  price: "",
  country: "",
  location: "",
  category: "rooms",
};

export default function ListingForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [existingUrl, setExistingUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!isEdit) {
      return undefined;
    }
    let cancelled = false;
    api
      .getListing(id)
      .then((listing) => {
        if (cancelled) {
          return;
        }
        if (listing.owner?.id && user && listing.owner.id !== user.id) {
          toast.error("You can only edit listings you own.");
          navigate(`/listings/${id}`);
          return;
        }
        setForm({
          title: listing.title || "",
          description: listing.description || "",
          price: listing.price ?? "",
          country: listing.country || "",
          location: listing.location || "",
          category: listing.category || "rooms",
        });
        setExistingUrl(listing.image?.url || "");
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message);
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
  }, [id, isEdit, user, navigate, toast]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (form.price === "" || Number(form.price) < 0 || Number.isNaN(Number(form.price))) {
      next.price = "Enter a valid price of 0 or more.";
    }
    if (!form.country.trim()) next.country = "Country is required.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!isEdit && !file) next.image = "Please upload a cover image.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("description", form.description.trim());
    data.append("price", String(form.price));
    data.append("country", form.country.trim());
    data.append("location", form.location.trim());
    data.append("category", form.category);
    if (file) {
      data.append("image", file);
    }

    setSubmitting(true);
    try {
      const listing = isEdit ? await api.updateListing(id, data) : await api.createListing(data);
      toast.success(isEdit ? "Listing updated." : "Listing created.");
      navigate(`/listings/${listing.id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="h-96 animate-pulse rounded-[2rem] bg-sand" />;
  }

  if (loadError) {
    return <ErrorState message={loadError} />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">{isEdit ? "Edit listing" : "Add a listing"}</h1>
      <p className="mt-2 text-muted">
        Share the essentials guests need: a clear title, honest description, nightly price in INR, and a strong cover photo.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-[2rem] border border-line bg-card p-6 md:p-8">
        <Field label="Title" error={errors.title}>
          <input
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
            placeholder="Sea-view loft in Bandra"
          />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea
            rows="5"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
            placeholder="What makes this stay special?"
          />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nightly price (INR)" error={errors.price}>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(event) => update("price", event.target.value)}
              className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
              placeholder="3500"
            />
          </Field>
          <Field label="Category">
            <select value={form.category} onChange={(event) => update("category", event.target.value)} className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent">
              {CATEGORIES.filter((item) => item.id !== "trending").map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Country" error={errors.country}>
            <input value={form.country} onChange={(event) => update("country", event.target.value)} className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent" placeholder="India" />
          </Field>
          <Field label="Location" error={errors.location}>
            <input value={form.location} onChange={(event) => update("location", event.target.value)} className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent" placeholder="Mumbai" />
          </Field>
        </div>
        <Field label="Cover image" error={errors.image} hint={isEdit ? "Keep the current photo, or choose a replacement." : "Guests see this first."}>
          <ImageUploader
            file={file}
            existingUrl={existingUrl}
            error={errors.image}
            onChange={(nextFile, imageError) => {
              setFile(nextFile);
              setErrors((current) => ({ ...current, image: imageError || "" }));
            }}
          />
        </Field>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Publish listing"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, hint, children }) {
  return (
    <div className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {hint ? <span className="mb-2 block text-xs text-muted">{hint}</span> : null}
      {children}
      {error ? <span className="mt-1 block text-sm text-red-700">{error}</span> : null}
    </div>
  );
}
