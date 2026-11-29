import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePageTitle } from "../hooks/usePageTitle";
import Field from "../components/ui/Field";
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
  usePageTitle(isEdit ? "Edit listing" : "Add a listing");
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
    setErrors((current) => ({ ...current, [field]: "" }));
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
    if (Object.keys(next).length) {
      toast.error("Please check the highlighted fields.");
    }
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
      <h1 className="text-3xl font-bold tracking-tight">{isEdit ? "Edit listing" : "Add a listing"}</h1>
      <p className="mt-2 text-muted">
        Share the essentials guests need: a clear title, honest description, nightly price in INR, and a strong cover photo.
      </p>

      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5 panel p-5 md:p-8">
        <Field label="Title" error={errors.title} value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Sea-view loft in Bandra" />
        <Field label="Description" error={errors.description} value={form.description} onChange={(event) => update("description", event.target.value)} as="textarea" rows="5" placeholder="What makes this stay special?" />
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nightly price (INR)" error={errors.price} value={form.price} onChange={(event) => update("price", event.target.value)} type="number" min="0" inputMode="numeric" placeholder="3500" />
          <Field label="Category" as="select" value={form.category} onChange={(event) => update("category", event.target.value)}>
            {CATEGORIES.filter((item) => item.id !== "trending").map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Field>
          <Field label="Location" error={errors.location} value={form.location} onChange={(event) => update("location", event.target.value)} placeholder="Mumbai" />
          <Field label="Country" error={errors.country} value={form.country} onChange={(event) => update("country", event.target.value)} placeholder="India" />
        </div>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Cover image</p>
          <ImageUploader
            file={file}
            existingUrl={existingUrl}
            error={errors.image}
            onChange={(nextFile, imageError) => {
              setFile(nextFile);
              setErrors((current) => ({ ...current, image: imageError || "" }));
            }}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full md:w-auto"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Publish listing"}
        </button>
      </form>
    </div>
  );
}
