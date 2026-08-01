import React, { useState } from 'react';

const candidates = [
    { id: "a", label: "Rahim Chowdhury" },
    { id: "b", label: "Karim Ahmed" },
    { id: "c", label: "Farhan Islam" },
];

const savedVotes = JSON.parse(localStorage.getItem("pollVotes")) || { a: 0, b: 0, c: 0 };

const startingOptions = candidates.map((c) => ({ ...c, votes: savedVotes[c.id] }));

const PollWidget = () => {

    const [options, setOptions] = useState(startingOptions)
    const [voted, setVoted] = useState(localStorage.getItem("pollVoted"))

    const total = options.reduce((sum, o) => sum + o.votes, 0);

    const castVote = (id) => {

        if (voted) return

        const updated = options.map(o => o.id === id ? { ...o, votes: o.votes + 1 } : o)

        setOptions(updated)

        const votesToSave = {}
        updated.forEach(o => votesToSave[o.id] = o.votes)
        localStorage.setItem("pollVotes", JSON.stringify(votesToSave))
        localStorage.setItem("pollVoted", id)

        setVoted(id)
    };

  return (
    <div className="rounded-md bg-(--color-line) border border-(--color-ink)/10 p-6 sm:p-8">
      <span className="text-xs font-semibold uppercase tracking-widest text-(--color-kit)">
        Fan poll
      </span>
      <h3 className="font-(family-name:--font-display) text-xl sm:text-2xl text-(--color-pitch) mt-2 mb-6">
        Who's your Player of the Month?
      </h3>

      <div className="space-y-4">
        {options.map((o) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          return (
            <button
              key={o.id}
              onClick={() => castVote(o.id)}
              disabled={!!voted}
              className={`w-full text-left ${voted ? "cursor-default" : "cursor-pointer"}`}
            >
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-semibold text-(--color-ink)">{o.label}</span>
                {voted && (
                  <span className="scoreboard-digits text-(--color-ink)/60">{pct}%</span>
                )}
              </div>
              <div className="h-2.5 rounded-full bg-(--color-concrete) overflow-hidden">
                <div
                  className="h-full rounded-full bg-(--color-gold) transition-all duration-700 ease-out"
                  style={{ width: voted ? `${pct}%` : "0%" }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-(--color-ink)/50">
        {voted
          ? `Thanks for voting! ${total.toLocaleString()} fans have had their say so far.`
          : "Tap an option to cast your vote."}
      </p>
    </div>
  );
};

export default PollWidget;
