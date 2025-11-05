const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5174/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorPayload = {};
    try {
      errorPayload = await response.json();
    } catch (error) {
      // ignore JSON parse errors
    }
    const error = new Error(errorPayload.error || response.statusText);
    error.status = response.status;
    error.details = errorPayload.details;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

export function fetchProducts() {
  return request("/products", { method: "GET" });
}

export function createProduct(payload) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function checkoutCart(items) {
  return request("/checkout", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}
