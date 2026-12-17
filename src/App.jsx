import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Navbar, { toolCatalog } from "./pages/Navbar.jsx";
import { API_USERS } from "./config/api.js";
import GuestDownloadStatus from "./components/GuestDownloadStatus.jsx";
import FeedbackPage from "./pages/FeedbackPage.jsx";
import { FileText, Sparkles, ShieldCheck, Zap, Heart } from "lucide-react";

function App() {
  const [showAllTools, setShowAllTools] = useState(false);
  const [availableTools, setAvailableTools] = useState(toolCatalog);
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    const loadToolStatuses = async () => {
      try {
        const response = await fetch(`${API_USERS}/admin/imagetools`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) return;

        const payload = await response.json();
        if (!mounted || !Array.isArray(payload.data)) return;

        const recordsByRoute = new Map(payload.data.map((tool) => [tool.route, tool]));
        setAvailableTools(toolCatalog.filter((tool) => {
          const record = recordsByRoute.get(tool.route);
          return !record || (record.status === "active" && !record.isDeleted);
        }));
      } catch (error) {
        console.error("Could not load image tool statuses:", error);
      }
    };

    loadToolStatuses();
    window.addEventListener("focus", loadToolStatuses);
    return () => {
      mounted = false;
      window.removeEventListener("focus", loadToolStatuses);
    };
  }, []);

  const visibleTools = showAllTools ? availableTools : availableTools.slice(0, 4);
  const isAdminRoute = location.pathname.startsWith("/admin") || location.pathname.startsWith("/superadmin");
  const requestedId = location.pathname !== "/"
    ? location.pathname.replace(/^\/+|\/+$/g, "")
    : location.hash.slice(1);
  const isFeedbackRoute = requestedId === "feedback";
  const requestedTool = availableTools.find((tool) => tool.route.slice(1) === requestedId);
  const renderedTools = requestedTool ? [requestedTool] : visibleTools;

  useEffect(() => {
    if (!requestedTool) return;
    window.requestAnimationFrame(() => {
      document.getElementById(requestedId)?.scrollIntoView({ block: "start" });
    });
  }, [requestedId, requestedTool]);

  return (
    <>
      {!isAdminRoute && <GuestDownloadStatus />}
      <Navbar
        showAllTools={showAllTools}
        tools={availableTools}
        onToggleTools={() => setShowAllTools((shown) => !shown)}
      />
      {isFeedbackRoute ? (
        <FeedbackPage />
      ) : renderedTools.map(({ route, Component }) => (
          <section key={route} id={route.slice(1)} className="app-section">
            <Component />
          </section>
      ))}

      {!isAdminRoute && (
        <footer className="site-footer">
          <div className="site-footer-inner">
            <div className="site-footer-top">
              <a href="/" className="site-footer-logo" aria-label="AI BG Remover home">
                <span className="site-footer-logo-mark">
                  <Sparkles size={18} aria-hidden="true" />
                </span>
                <span>AI BG Remover</span>
              </a>
              <p className="site-footer-tagline">
                Clean, transparent images in seconds. Powered by AI.
              </p>
              <div className="site-footer-badges">
                <span className="site-footer-badge"><Zap size={13} aria-hidden="true" /> Fast</span>
                <span className="site-footer-badge"><ShieldCheck size={13} aria-hidden="true" /> Private</span>
                <span className="site-footer-badge"><Heart size={13} aria-hidden="true" /> Free</span>
              </div>
            </div>

            <div className="site-footer-links">
              <a href="#background-removal">BG Remover</a>
              <a href="#background-changer">Backgrounds</a>
              <a href="#image-compressor">Compressor</a>
              <a href="#image-converter">Converter</a>
              <a href="#bulk-processing">Bulk</a>
              <a href="#image-analyzer">Analyzer</a>
              <Link to="/feedback">Feedback</Link>
            </div>

            <div className="site-footer-cta">
              <span className="site-footer-cta-text">Summarize meetings with AI</span>
              <a
                href="https://frontend-rrdu.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer-meeting-link"
              >
                <FileText size={16} aria-hidden="true" />
                <span>Meeting Summarizer</span>
              </a>
            </div>
          </div>

          <div className="site-footer-bottom">
            <span>© 2026 AI BG Remover. All rights reserved.</span>
            <span>Made with <Heart size={12} aria-hidden="true" /> for simpler editing</span>
          </div>
        </footer>
      )}
    </>
  );
}

export default App;
