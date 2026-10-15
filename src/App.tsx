import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { api, CatalogProvider, setCsrf, useCatalog } from "@/lib/api";
import type { User } from "@/lib/types";
import { Loading, Notice, Button } from "@/components/UI";
import PublicShell from "@/components/PublicShell";
const HomePage = lazy(() => import("@/pages/HomePage"));
const PackagesPage = lazy(() => import("@/pages/PackagesPage"));
const SamplesPage = lazy(() => import("@/pages/SamplesPage"));
const LayoutsPage = lazy(() => import("@/pages/LayoutsPage"));
const HowItWorksPage = lazy(() => import("@/pages/HowItWorksPage"));
const FAQPage = lazy(() => import("@/pages/FAQPage"));
const BookingPage = lazy(() => import("@/pages/BookingPage"));
const BookingStatusPage = lazy(() => import("@/pages/BookingStatusPage"));
const FeedbackPage = lazy(() => import("@/pages/FeedbackPage"));
const AdminLoginPage = lazy(() => import("@/pages/AdminLoginPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const navigate = (page: string) => {
  location.hash = "/" + page;
};
function route() {
  const hash = location.hash.replace(/^#\/?/, "");
  return hash.split("?")[0] || "home";
}
class ErrorBoundary extends Component<
  { children: ReactNode },
  {
    failed: boolean;
  }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="ps-service-state">
        <h1>Something went wrong.</h1>
        <p>Please reload the page to continue.</p>
        <Button onClick={() => location.reload()}>Reload</Button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function TermsPage() {
  const { data } = useCatalog();
  return (
    <PublicShell eyebrow="Before your event" title="TERMS & PRIVACY.">
      <article className="aw-card ps-panel ps-legal">
        <p>{data.terms.content}</p>
        <small>Last updated {data.terms.version} UTC</small>
      </article>
    </PublicShell>
  );
}
function Router() {
  const [page, setPage] = useState(route),
    [user, setUser] = useState<User | null>(null),
    [authLoading, setAuthLoading] = useState(true),
    [authError, setAuthError] = useState("");
  useEffect(() => {
    const onHash = () => {
      setPage(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    const expired = () => {
      setUser(null);
      setCsrf("");
      navigate("admin");
    };
    window.addEventListener("ps-session-expired", expired);
    return () => window.removeEventListener("ps-session-expired", expired);
  }, []);
  useEffect(() => {
    let active = true;
    if (!page.startsWith("admin")) {
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    setAuthError("");
    api<{ user: User; csrfToken: string }>("/auth/session")
      .then((r) => {
        if (active) {
          setUser(r.user);
          setCsrf(r.csrfToken);
        }
      })
      .catch((e) => {
        if (active) {
          setUser(null);
          if (e.status !== 401) setAuthError(e.message);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page.startsWith("admin")]);
  useEffect(() => {
    document.title =
      (page === "home" ? "Photobooth for your celebration" : page.replaceAll("-", " ")) +
      " | Perfect Shots";
  }, [page]);
  if (page.startsWith("admin")) {
    if (authLoading) return <Loading />;
    if (!user)
      return (
        <>
          {authError && <Notice message={authError} />}
          <AdminLoginPage
            onLogin={(u) => {
              setUser(u);
              navigate("admin-dashboard");
            }}
          />
        </>
      );
    return (
      <CatalogProvider>
        <AdminPage
          user={user}
          section={page === "admin" ? "dashboard" : page.replace("admin-", "")}
          onLogout={() => {
            setUser(null);
            navigate("admin");
          }}
        />
      </CatalogProvider>
    );
  }
  let content: ReactNode;
  switch (page) {
    case "home":
      content = <HomePage onNavigate={navigate} />;
      break;
    case "packages":
      content = <PackagesPage onNavigate={navigate} />;
      break;
    case "samples":
      content = <SamplesPage />;
      break;
    case "layouts":
      content = <LayoutsPage />;
      break;
    case "how-it-works":
      content = <HowItWorksPage onNavigate={navigate} />;
      break;
    case "faq":
      content = <FAQPage onNavigate={navigate} />;
      break;
    case "booking":
      content = <BookingPage />;
      break;
    case "booking-status":
      content = <BookingStatusPage />;
      break;
    case "feedback":
      content = <FeedbackPage />;
      break;
    case "terms":
      content = <TermsPage />;
      break;
    default:
      content = (
        <PublicShell eyebrow="404" title="PAGE NOT FOUND.">
          <a className="ps-book-link" href="#/home">
            Back to home
          </a>
        </PublicShell>
      );
  }
  return (
    <CatalogProvider>
      <div className="ps-customer" key={page}>
        {content}
      </div>
    </CatalogProvider>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <a
        className="ps-skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <Suspense fallback={<Loading />}>
        <Router />
      </Suspense>
    </ErrorBoundary>
  );
}
