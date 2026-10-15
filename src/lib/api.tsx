import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Catalog } from "./types";
let csrf = "";
export function setCsrf(value: string) {
  csrf = value;
}
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch("/api" + path, {
      ...options,
      credentials: "same-origin",
      headers: {
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Unable to reach Perfect Shots. Check your connection and try again.", 0);
  }
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    throw new ApiError("The booking service is unavailable. Please try again later.", 503);
  }
  if (!response.ok) {
    if (response.status === 401 && path.startsWith("/admin"))
      window.dispatchEvent(new Event("ps-session-expired"));
    throw new ApiError(
      data?.message || "The request could not be completed.",
      response.status,
      data?.fields,
    );
  }
  return data as T;
}
export function useResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((n) => n + 1), []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<T>(path)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, revision]);
  return { data, error, loading, reload };
}
const CatalogContext = createContext<{
  data: Catalog;
  refresh: () => void;
} | null>(null);
export function CatalogProvider({ children }: { children: ReactNode }) {
  const resource = useResource<Catalog>("/public/catalog");
  useEffect(() => {
    const refresh = () => resource.reload();
    window.addEventListener("ps-catalog-updated", refresh);
    return () => window.removeEventListener("ps-catalog-updated", refresh);
  }, [resource.reload]);
  if (!resource.data)
    return (
      <div className="ps-service-state" role="status">
        <h1>PERFECT SHOTS</h1>
        <p>{resource.error || "Getting everything ready…"}</p>
        {resource.error && (
          <button className="aw-button aw-button--primary" onClick={resource.reload}>
            Try again
          </button>
        )}
        <a href="#/admin">Administrator sign in</a>
      </div>
    );
  return (
    <CatalogContext.Provider value={{ data: resource.data, refresh: resource.reload }}>
      {resource.error && (
        <div className="ps-banner" role="alert">
          {resource.error}
          <button onClick={resource.reload}>Retry</button>
        </div>
      )}
      {children}
    </CatalogContext.Provider>
  );
}
export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("CatalogProvider missing");
  return context;
}
export function catalogChanged() {
  window.dispatchEvent(new Event("ps-catalog-updated"));
}
