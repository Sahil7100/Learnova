const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const ACCESS_TOKEN_KEY = "learnova_access_token";
const REFRESH_TOKEN_KEY = "learnova_refresh_token";

function readStorage(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeStorage(key, value) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage restrictions
  }
}

let inMemoryAccessToken = readStorage(ACCESS_TOKEN_KEY);
let inMemoryRefreshToken = readStorage(REFRESH_TOKEN_KEY);
let refreshPromise = null;

export function setAuthTokens(accessToken, refreshToken) {
  inMemoryAccessToken = accessToken || "";
  writeStorage(ACCESS_TOKEN_KEY, inMemoryAccessToken);

  if (refreshToken !== undefined) {
    inMemoryRefreshToken = refreshToken || "";
    writeStorage(REFRESH_TOKEN_KEY, inMemoryRefreshToken);
  }
}

export function clearAuthTokens() {
  setAuthTokens("", "");
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function getRefreshToken() {
  return inMemoryRefreshToken;
}

function buildErrorMessage(payload, fallback) {
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    const detail = typeof first === "object" ? Object.values(first)[0] : String(first);
    if (detail) return detail;
  }
  return payload?.message || fallback;
}

async function tryRefreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/api/v1/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        inMemoryRefreshToken ? { refreshToken: inMemoryRefreshToken } : {}
      ),
    })
      .then(async (res) => {
        if (!res.ok) {
          clearAuthTokens();
          return false;
        }
        const json = await res.json();
        const nextAccess = json?.data?.accessToken || "";
        const nextRefresh = json?.data?.refreshToken || "";
        setAuthTokens(nextAccess, nextRefresh || undefined);
        return Boolean(nextAccess);
      })
      .catch(() => {
        clearAuthTokens();
        return false;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch(path, options = {}, { retryOnUnauthorized = true } = {}) {
  const { body, headers: customHeaders = {}, ...rest } = options;

  const headers = { ...customHeaders };
  if (body !== undefined && !(body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (inMemoryAccessToken && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${inMemoryAccessToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    credentials: "include",
    headers,
    body: body !== undefined && typeof body !== "string" && !(body instanceof FormData)
      ? JSON.stringify(body)
      : body,
  });

  const isAuthEndpoint =
    path.includes("/auth/login") ||
    path.includes("/auth/register") ||
    path.includes("/auth/refresh-token");

  if (res.status === 401 && retryOnUnauthorized && !isAuthEndpoint) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return apiFetch(path, options, { retryOnUnauthorized: false });
    }
  }

  let payload = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await res.json();
  }

  if (!res.ok) {
    const err = new Error(buildErrorMessage(payload, `Request failed (${res.status})`));
    err.status = res.status;
    err.errors = payload?.errors || [];
    throw err;
  }

  return payload;
}

/**
 * Extracts a YouTube embed URL if the resource is a standard YouTube link.
 */
export function getYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    let videoId = "";
    if (url.hostname.includes("youtube.com")) {
      videoId = url.searchParams.get("v") || "";
      if (!videoId && url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/embed/")[1]?.split("/")[0] || "";
      }
    } else if (url.hostname === "youtu.be") {
      videoId = url.pathname.slice(1).split("/")[0] || "";
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}
