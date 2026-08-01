import { useEffect, useState } from "react";

const API = "http://localhost:3000";

function formatKickoff(targetDate) {
  const datePart = targetDate.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  const timePart = targetDate.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { datePart, timePart };
}

// Combines a match's stored "YYYY-MM-DD" date and "HH:MM" time fields into
// a single Date object so we can sort fixtures chronologically and format
// kickoff for display.
function toKickoffDate(match) {
  if (!match?.date) return null;
  const combined = new Date(`${match.date}T${match.time || "00:00"}`);
  return Number.isNaN(combined.getTime()) ? null : combined;
}

/**
 * Matchday scoreboard: fetches admin-created matches and shows the next
 * upcoming fixture with its kickoff date and time. This is the site's
 * signature element, reused (in smaller form) for stat blocks on the About page.
 */
export default function Scoreboard() {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetch(`${API}/matches?status=upcoming`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const withKickoff = data
          .map((m) => ({ ...m, kickoff: toKickoffDate(m) }))
          .filter((m) => m.kickoff)
          .sort((a, b) => a.kickoff - b.kickoff);
        setMatch(withKickoff[0] || null);
      })
      .catch((err) => {
        console.error("Failed to load next fixture:", err);
        if (!cancelled) setError("Couldn't load the next fixture right now.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-md bg-(--color-pitch) border border-(--color-gold)/30 p-6 sm:p-8 shadow-xl">
        <p className="text-sm text-(--color-line)/60">Loading next fixture...</p>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="rounded-md bg-(--color-pitch) border border-(--color-gold)/30 p-6 sm:p-8 shadow-xl">
        <p className="text-sm text-(--color-line)/60">
          {error || "No upcoming fixtures scheduled yet."}
        </p>
      </div>
    );
  }

  const home = match.home ? "Titans" : match.opponent;
  const away = match.home ? match.opponent : "Titans";
  const { datePart, timePart } = formatKickoff(match.kickoff);

  return (
    <div className="rounded-md bg-(--color-pitch) border border-(--color-gold)/30 p-6 sm:p-8 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-(--color-gold)">
          Next fixture
        </span>
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-(--color-line)/60">
          <span className="h-2 w-2 rounded-full bg-(--color-kit) animate-pulse" />
          {match.competition}
        </span>
      </div>

      <div className="grid grid-cols-3 items-center gap-4 mb-8">
        <div className="text-center">
          <div className="font-(family-name:--font-display) text-(--color-line) text-lg sm:text-2xl leading-tight">
            {home}
          </div>
        </div>
        <div className="text-center font-(family-name:--font-display) text-(--color-gold) text-xl sm:text-2xl">
          VS
        </div>
        <div className="text-center">
          <div className="font-(family-name:--font-display) text-(--color-line) text-lg sm:text-2xl leading-tight">
            {away}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 mb-6">
        <span className="scoreboard-digits text-(--color-line) text-2xl sm:text-3xl font-semibold">
          {timePart}
        </span>
        <span className="text-xs tracking-widest uppercase text-(--color-line)/60">
          Kickoff · {datePart}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-(--color-line)/60 border-t border-(--color-line)/10 pt-4">
        <span>{match.venue}</span>
        <a href="/fixtures" className="font-semibold text-(--color-gold) hover:text-(--color-line) transition-colors">
          Book your seat →
        </a>
      </div>
    </div>
  );
}