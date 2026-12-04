"use client";

import { useState } from "react";
import { SCORED_SPORTS } from "@/utils/sports";

export default function SportPreferencePicker({
  initialSportIds = [],
  submitLabel = "Save",
  description,
  onSave,
}) {
  const [selected, setSelected] = useState(() => new Set(initialSportIds));
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  function toggleSport(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setNotice(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const sportIds = [...selected];
    if (sportIds.length === 0) {
      setNotice({ type: "error", text: "Pick at least one sport." });
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      await onSave(sportIds);
    } catch (error) {
      const message = error?.response?.data?.error || "We couldn’t save your preferences. Try again.";
      setNotice({ type: "error", text: message });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="preference-picker" onSubmit={handleSubmit}>
      {description && <p className="card-description">{description}</p>}
      <fieldset className="preference-picker-grid" disabled={pending}>
        <legend className="sr-only">Sports to show in navigation</legend>
        {SCORED_SPORTS.map((sport) => {
          const checked = selected.has(sport.id);
          return (
            <button
              key={sport.id}
              type="button"
              className={`preference-chip${checked ? " is-selected" : ""}`}
              aria-pressed={checked}
              onClick={() => toggleSport(sport.id)}
            >
              {sport.name}
            </button>
          );
        })}
      </fieldset>
      <button className="submit-button" type="submit" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
      {notice && (
        <p className={`form-notice ${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
          {notice.text}
        </p>
      )}
    </form>
  );
}