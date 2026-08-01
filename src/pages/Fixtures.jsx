import { useEffect, useState } from "react";
import FixtureCard from "../components/FixtureCard";

const API = "http://localhost:3000";

function splitMatchDate(isoDate) {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return { date: "--", month: "" };
  return {
    date: String(parsed.getDate()).padStart(2, "0"),
    month: parsed.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
  };
}

export default function Fixtures() {
  const [fixtures, setFixtures] = useState([]);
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
        const mapped = data.map((m) => ({
          ...splitMatchDate(m.date),
          opponent: m.opponent,
          competition: m.competition,
          home: !!m.home,
        }));
        setFixtures(mapped);
      })
      .catch((err) => {
        console.error("Failed to load fixtures:", err);
        if (!cancelled) setError("Couldn't load fixtures right now. Please try again later.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-10 md:py-12">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8">
        Upcoming Fixtures
      </h1>

      {loading && <p className="text-sm text-gray-500">Loading fixtures...</p>}

      {!loading && error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && fixtures.length === 0 && (
        <p className="text-sm text-gray-500">No upcoming fixtures scheduled yet.</p>
      )}

      {!loading && !error && fixtures.length > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-nowrap sm:gap-5 md:gap-6 sm:overflow-x-auto sm:snap-x sm:pb-2 sm:-mx-1 sm:px-1">
          {fixtures.map((fixture, index) => (
            <div key={index} className="w-full sm:w-[260px] md:w-[280px] flex-shrink-0 snap-start">
              <FixtureCard {...fixture} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}