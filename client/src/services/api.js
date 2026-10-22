const API_BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { "Content-Type": "application/json", ...(options.headers || {}) };

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers,
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const message = payload.error?.message || "Something went wrong. Please try again.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload.data;
}

export const api = {
  getMe: () => request("/auth/me"),
  signup: (body) => request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  getListings: (params = {}) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/listings${suffix}`);
  },
  getListing: (id) => request(`/listings/${id}`),
  createListing: (formData) => request("/listings", { method: "POST", body: formData }),
  updateListing: (id, formData) => request(`/listings/${id}`, { method: "PATCH", body: formData }),
  deleteListing: (id) => request(`/listings/${id}`, { method: "DELETE" }),
  createReview: (listingId, body) =>
    request(`/listings/${listingId}/reviews`, {
      method: "POST",
      body: JSON.stringify({ review: body }),
    }),
  deleteReview: (listingId, reviewId) =>
    request(`/listings/${listingId}/reviews/${reviewId}`, { method: "DELETE" }),
};
