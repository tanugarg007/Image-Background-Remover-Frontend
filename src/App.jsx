
import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Navbar, { toolCatalog } from "./pages/Navbar.jsx";
import { API_USERS } from "./config/api.js";
import GuestDownloadStatus from "./components/GuestDownloadStatus.jsx";
import FeedbackPage from "./pages/FeedbackPage.jsx";
import { FileText, Sparkles } from "lucide-react";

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
  // When a tool is selected from the navigation, render that tool on its own.
  // Keeping the home page's other tools mounted above it makes every tool
  // appear much farther down the page and forces unnecessary scrolling.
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

      {/* Floating Meeting Summarizer quick link near the top */}
      {!isAdminRoute && (
        <a
          href="https://frontend-rrdu.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="meeting-summarizer-float"
          aria-label="Open Meeting Summarizer"
        >
          <span className="meeting-summarizer-float-icon">
            <FileText size={20} />
          </span>
          <span className="meeting-summarizer-float-text">Meeting Summarizer</span>
        </a>
      )}

      {!isAdminRoute && (
        <footer className="site-footer">
          <div className="site-footer-brand">
            <Sparkles size={16} aria-hidden="true" />
            <span>AI BG Remover</span>
          </div>
          <p className="site-footer-copy">
            Clean, transparent images in seconds. No complicated editing required.
          </p>
          <div className="site-footer-links">
            <a
              href="https://frontend-rrdu.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer-meeting-link"
            >
              <FileText size={16} aria-hidden="true" />
              <span>Meeting Summarizer</span>
            </a>
            <span className="site-footer-sep" aria-hidden="true">·</span>
            <Link to="/feedback" className="site-footer-link">Feedback</Link>
          </div>
          <span className="site-footer-copy site-footer-copyright">
            © 2026 AI BG Remover. All rights reserved.
          </span>
        </footer>
      )}
    </>
  );
}

export default App;
