import React, { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  X,
  Plus,
  Minus,
  LayoutDashboard,
  Map,
  PanelsTopLeft,
  NotebookPen,
  BookOpen,
  CircleHelp,
  Sprout,
  Bird,
  Recycle,
  Wallet,
  UsersRound,
  Heart,
  Hourglass,
  MessagesSquare,
  FlaskConical,
  Blocks,
  Tag,
  Rocket,
  Megaphone,
  HeartHandshake,
  Settings2,
  Landmark,
  Search,
  TrendingUp,
  Calculator,
  Lightbulb,
  Target,
  Flag,
  Download,
  Menu,
  Sparkles,
  Clock3,
  LockKeyhole,
  ExternalLink,
  PencilLine,
  Leaf,
  CircleDollarSign,
  ShieldCheck,
  FileText,
  RefreshCw,
  CheckCircle,
  Circle,
  AlertCircle,
  Mail,
  GraduationCap,
  Compass,
  Zap,
} from "lucide-react";

const icons = {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  X,
  Plus,
  Minus,
  LayoutDashboard,
  Map,
  PanelsTopLeft,
  NotebookPen,
  BookOpen,
  CircleHelp,
  Sprout,
  Bird,
  Recycle,
  Wallet,
  UsersRound,
  Heart,
  Hourglass,
  MessagesSquare,
  FlaskConical,
  Blocks,
  Tag,
  Rocket,
  Megaphone,
  HeartHandshake,
  Settings2,
  Landmark,
  Search,
  TrendingUp,
  Calculator,
  Lightbulb,
  Target,
  Flag,
  Download,
  Menu,
  Sparkles,
  Clock3,
  LockKeyhole,
  ExternalLink,
  PencilLine,
  Leaf,
  CircleDollarSign,
  ShieldCheck,
  FileText,
  RefreshCw,
  CheckCircle,
  Circle,
  AlertCircle,
  Mail,
  GraduationCap,
  Compass,
  Zap,
};
export function Icon({ name, size = 20, ...props }) {
  const Component = icons[name] || Lightbulb;
  return (
    <Component size={size} strokeWidth={1.7} aria-hidden="true" {...props} />
  );
}
export function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "compact" : ""}`}>
      <span className="brand-mark">
        <span />
        <span />
        <span />
      </span>
      {!compact && (
        <span>
          foundry<span className="brand-period">.</span>
        </span>
      )}
    </div>
  );
}
export function Pill({ children, className = "" }) {
  return <span className={`pill ${className}`}>{children}</span>;
}
export function Avatar({ mentor = false }) {
  return (
    <svg
      className={`avatar ${mentor ? "mentor-avatar" : ""}`}
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <rect
        width="48"
        height="48"
        rx="24"
        fill={mentor ? "#e8bd7e" : "#e8ddca"}
      />
      <path
        d="M7 48c0-11 6-17 17-17s17 6 17 17"
        fill={mentor ? "#58725a" : "#56716a"}
      />
      <path d="M18 28v7q6 6 12 0v-8" fill="#bf8665" />
      <ellipse cx="24" cy="20" rx="10" ry="12" fill="#dba17d" />
      <path d="M14 22V13q2-10 13-8 12 2 8 15l-5-9q-9 8-17 6" fill="#3c342c" />
      {mentor && (
        <>
          <path d="M15 21h8m3 0h8m-11 0h3" stroke="#493d32" strokeWidth="1.5" />
          <rect
            x="15"
            y="18"
            width="8"
            height="6"
            rx="2"
            fill="none"
            stroke="#493d32"
          />
          <rect
            x="26"
            y="18"
            width="8"
            height="6"
            rx="2"
            fill="none"
            stroke="#493d32"
          />
        </>
      )}
      <path
        d="M21 27q3 2 6 0"
        fill="none"
        stroke="#8b4e39"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="1" fill="#3c342c" />
      <circle cx="29" cy="20" r="1" fill="#3c342c" />
    </svg>
  );
}

export function Modal({ children, onClose, label, wide = false }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const element = dialog.current;
    const focusable = () => [
      ...element.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), textarea, select, [tabindex="0"]',
      ),
    ];
    const firstInput = element.querySelector("[data-autofocus]");
    (firstInput || element).focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const nodes = focusable();
        if (!nodes.length) {
          e.preventDefault();
          return;
        }
        if (
          e.shiftKey &&
          (document.activeElement === nodes[0] ||
            document.activeElement === element)
        ) {
          e.preventDefault();
          nodes.at(-1).focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === nodes.at(-1) ||
            document.activeElement === element)
        ) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className={`modal ${wide ? "modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        ref={dialog}
        tabIndex={-1}
      >
        <button
          className="icon-button modal-close"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <Icon name="X" size={21} />
        </button>
        {children}
      </section>
    </div>
  );
}

export function MiniChart({
  color = "#759585",
  points = [8, 11, 9, 16, 13, 21, 22, 27],
}) {
  const max = Math.max(...points, 1),
    min = Math.min(...points, 0);
  const d = points
    .map(
      (n, i) =>
        `${i ? "L" : "M"}${(i / Math.max(1, points.length - 1)) * 100},${32 - ((n - min) / Math.max(1, max - min)) * 25}`,
    )
    .join(" ");
  return (
    <svg className="mini-chart" viewBox="0 0 104 38" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EmptyState({ icon = "NotebookPen", title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={30} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function Progress({ value, className = "", label }) {
  return (
    <div
      className={`progress-track ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
