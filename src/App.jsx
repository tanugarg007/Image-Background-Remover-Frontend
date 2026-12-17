import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Navbar, { toolCatalog } from "./pages/Navbar.jsx";
import { API_USERS } from "./config/api.js";
import GuestDownloadStatus from "./components/GuestDownloadStatus.jsx";
import FeedbackPage from "./pages/FeedbackPage.jsx";
import { Sparkles, ShieldCheck, Zap, Heart } from "lucide-react";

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
          <div className="site-footer-glow" aria-hidden="true" />
          <div className="site-footer-inner">
            <div className="site-footer-brand-col">
              <a href="/" className="site-footer-logo" aria-label="AI BG Remover home">
                <span className="site-footer-logo-mark">
                  <Sparkles size={18} aria-hidden="true" />
                </span>
                <span className="site-footer-logo-text">AI BG Remover</span>
              </a>
              <p className="site-footer-tagline">
                Clean, transparent images in seconds. Powered by AI, built for everyone.
              </p>
              <div className="site-footer-badges">
                <span className="site-footer-badge"><Zap size={12} aria-hidden="true" /> Fast</span>
                <span className="site-footer-badge"><ShieldCheck size={12} aria-hidden="true" /> Private</span>
                <span className="site-footer-badge"><Heart size={12} aria-hidden="true" /> Free</span>
              </div>
            </div>

            <div className="site-footer-col">
              <h4 className="site-footer-heading">Tools</h4>
              <ul className="site-footer-list">
                <li><a href="#background-removal">Background Remover</a></li>
                <li><a href="#background-changer">Background Changer</a></li>
                <li><a href="#image-compressor">Image Compressor</a></li>
                <li><a href="#image-converter">Image Converter</a></li>
              </ul>
            </div>

            <div className="site-footer-col">
              <h4 className="site-footer-heading">More</h4>
              <ul className="site-footer-list">
                <li><a href="#bulk-processing">Bulk Processing</a></li>
                <li><a href="#image-analyzer">Image Analyzer</a></li>
                <li><a href="#quality-controls">Quality Controls</a></li>
                <li><Link to="/feedback">Feedback</Link></li>
              </ul>
            </div>

            <div className="site-footer-col site-footer-cta-col">
              <h4 className="site-footer-heading">Try also</h4>
              <p className="site-footer-cta-text">
                Summarize your meetings with AI in one click.
              </p>
              <a
                href="https://frontend-rrdu.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-meeting-summarizer"
                aria-label="Open Meeting Summarizer"
              >
                <span className="ms-sparkle-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 1.5l1.35 4.15L13.5 7l-4.15 1.35L8 12.5l-1.35-4.15L2.5 7l4.15-1.35L8 1.5Z" fill="currentColor" />
                    <path d="M13 10l.6 1.8L15.4 12.4l-1.8.6L13 14.8l-.6-1.8-1.8-.6 1.8-.6L13 10Z" fill="currentColor" opacity="0.85" />
                  </svg>
                </span>
                <span className="ms-text-group">
                  <span className="ms-title">Meeting Summarizer</span>
                  <span className="ms-tag">AI POWERED</span>
                </span>
                <span className="ms-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="site-footer-bottom">
            <span className="site-footer-copyright">© 2026 AI BG Remover. All rights reserved.</span>
            <span className="site-footer-made">Made with <Heart size={12} aria-hidden="true" /> for simpler editing</span>
          </div>
        </footer>
      )}
    </>
  );
}

export default App;
