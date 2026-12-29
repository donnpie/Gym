import { useState } from "react";
import { formatDate } from "../format";
import { useStore } from "../store";
import { Section } from "./common";

/** Dated log of every note one person wrote on one exercise, newest first. */
export function NotesLog() {
  const { sessions } = useStore();
  const [personId, setPersonId] = useState<number | null>(null);
  const [exerciseId, setExerciseId] = useState<number | null>(null);

  const notes = sessions.flatMap(s => s.participants.flatMap(p => p.entries
    .filter(e => e.notes.trim())
    .map(e => ({ id: e.id, date: s.date, personId: p.person_id, person: p.name, exerciseId: e.exercise_id, exercise: e.name, text: e.notes.trim() }))));

  // Only offer people and exercises that have notes.
  const byId = <T extends { id: number; name: string }>(items: T[]) =>
    [...new Map(items.map(i => [i.id, i])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const people = byId(notes.map(n => ({ id: n.personId, name: n.person })));
  const forPerson = notes.filter(n => n.personId === personId);
  const exercises = byId(forPerson.map(n => ({ id: n.exerciseId, name: n.exercise })))
    .map(e => ({ ...e, count: forPerson.filter(n => n.exerciseId === e.id).length }));
  const exercise = exercises.find(e => e.id === exerciseId);
  const log = exercise ? forPerson.filter(n => n.exerciseId === exercise.id).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id) : [];

  return (
    <Section id="notes" title="Notes">
      {people.length === 0 ? <div className="empty">No notes yet. Add them under an exercise in a session.</div> : (
        <>
          <div className="history-filters">
            <div>
              <label>Person</label>
              <select className="notes-person" value={personId ?? ""}
                onChange={e => { setPersonId(e.target.value ? Number(e.target.value) : null); setExerciseId(null); }}>
                <option value="">Choose a person</option>
                {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label>Exercise</label>
              <select className="notes-exercise" value={exercise?.id ?? ""} disabled={personId == null}
                onChange={e => setExerciseId(e.target.value ? Number(e.target.value) : null)}>
                <option value="">Choose an exercise</option>
                {exercises.map(e => <option key={e.id} value={e.id}>{e.name} ({e.count})</option>)}
              </select>
            </div>
          </div>
          {exercise ? (
            <div className="notes-log">
              {log.map(n => (
                <div key={n.id} className="notes-log-row">
                  <div className="notes-log-date">{formatDate(n.date)}</div>
                  <div className="notes-log-text">{n.text}</div>
                </div>
              ))}
            </div>
          ) : <div className="empty small">Choose a person and an exercise to see their notes.</div>}
        </>
      )}
    </Section>
  );
}
