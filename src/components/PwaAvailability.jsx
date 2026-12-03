import React, { useEffect, useRef, useState } from "react";
import { Download, RefreshCw, WifiOff, CheckCircle2 } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import "../pwa.css";

export default function PwaAvailability() {
  // Keep development free of service workers and their persistent caches.
  return import.meta.env.PROD ? <ProductionAvailability /> : null;
}

function ProductionAvailability() {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [cached, setCached] = useState(false);
  const [registrationError, setRegistrationError] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [actionError, setActionError] = useState("");
  const registrationRef = useRef(null);
  const lastUpdateCheck = useRef(0);
  const supported = "serviceWorker" in navigator && window.isSecureContext;
  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      registrationRef.current = registration;
      if (registration?.active) setCached(true);
    },
    onRegisterError() {
      setRegistrationError(true);
    },
  });

  useEffect(() => {
    let mounted = true;
    let connectionCheck;
    const expectedScope = new URL(import.meta.env.BASE_URL, location.origin)
      .href;
    if (supported) {
      // `offlineReady` signals a fresh install; `ready` also covers return visits.
      navigator.serviceWorker.ready.then((registration) => {
        if (mounted && registration.scope === expectedScope) setCached(true);
      });
    }
    async function checkForUpdate(force = false) {
      if (!navigator.onLine || document.visibilityState === "hidden") return;
      if (!force && Date.now() - lastUpdateCheck.current < 60000) return;
      lastUpdateCheck.current = Date.now();
      connectionCheck?.abort();
      const probe = new AbortController();
      connectionCheck = probe;
      const timeout = setTimeout(() => probe.abort(), 5000);
      try {
        // Workbox precaches GETs. A HEAD bypasses both that cache and the HTTP
        // cache, distinguishing a live connection from a cached response.
        // navigator.onLine alone can report true on disconnected networks.
        const response = await fetch(
          `${import.meta.env.BASE_URL}manifest.webmanifest`,
          {
            method: "HEAD",
            cache: "no-store",
            signal: probe.signal,
          },
        );
        if (mounted && connectionCheck === probe)
          setOnline(response.ok && navigator.onLine);
        if (response.ok)
          registrationRef.current?.update().catch(() => {
            // A failed background check must never interrupt a cached game.
          });
      } catch {
        if (mounted && connectionCheck === probe) setOnline(false);
      } finally {
        clearTimeout(timeout);
      }
    }
    const becameOnline = () => {
      checkForUpdate(true);
    };
    const becameOffline = () => {
      connectionCheck?.abort();
      setOnline(false);
    };
    const focusCheck = () => {
      checkForUpdate();
    };
    const canInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const installed = () => {
      setInstallPrompt(null);
      setInstalling(false);
    };
    window.addEventListener("online", becameOnline);
    window.addEventListener("offline", becameOffline);
    window.addEventListener("focus", focusCheck);
    document.addEventListener("visibilitychange", focusCheck);
    window.addEventListener("beforeinstallprompt", canInstall);
    window.addEventListener("appinstalled", installed);
    checkForUpdate(true);
    return () => {
      mounted = false;
      connectionCheck?.abort();
      window.removeEventListener("online", becameOnline);
      window.removeEventListener("offline", becameOffline);
      window.removeEventListener("focus", focusCheck);
      document.removeEventListener("visibilitychange", focusCheck);
      window.removeEventListener("beforeinstallprompt", canInstall);
      window.removeEventListener("appinstalled", installed);
    };
  }, [supported]);

  async function install() {
    if (!installPrompt) return;
    setInstalling(true);
    setActionError("");
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } catch {
      setActionError("Use your browser’s install option to add Foundry.");
    } finally {
      setInstalling(false);
    }
  }

  async function update() {
    setUpdating(true);
    setActionError("");
    try {
      await updateServiceWorker(true);
    } catch {
      setActionError(
        "The update couldn’t finish. Your current game is still available.",
      );
      setUpdating(false);
    }
  }

  const ready = cached || offlineReady;
  const status = !online
    ? ready
      ? "You’re offline. Keep building."
      : "You’re offline. Reconnect once to enable offline play."
    : ready
      ? "Ready for offline play"
      : !supported || registrationError
        ? "Offline play isn’t available in this browser."
        : "Preparing offline play…";
  const StatusIcon = !online ? WifiOff : CheckCircle2;

  return (
    <section className="pwa-availability" aria-label="App availability">
      <div className="pwa-status-row">
        <span className="pwa-status" role="status">
          <StatusIcon size={15} aria-hidden="true" />
          {status}
        </span>
        {installPrompt && (
          <button
            className="pwa-install"
            onClick={install}
            disabled={installing}
          >
            <Download size={14} aria-hidden="true" />
            {installing ? "Installing…" : "Install app"}
          </button>
        )}
      </div>
      {needRefresh && (
        <div className="pwa-update" role="status">
          <RefreshCw size={19} aria-hidden="true" />
          <div>
            <strong>A new chapter is ready.</strong>
            <p>
              Finish your current decision, then update. Your saved venture
              stays with you.
            </p>
          </div>
          <div className="pwa-update-actions">
            <button onClick={() => setNeedRefresh(false)} disabled={updating}>
              Later
            </button>
            <button
              className="button button-dark"
              onClick={update}
              disabled={updating}
            >
              {updating ? "Updating…" : "Update now"}
            </button>
          </div>
        </div>
      )}
      {actionError && (
        <p className="pwa-error" role="status">
          {actionError}
        </p>
      )}
    </section>
  );
}
