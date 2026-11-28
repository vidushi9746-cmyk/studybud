import type { ReportData } from '@/lib/progressReport';

/** Read-only, printable view of a shared report. Plain text only (React escapes everything). */
export default function ReportView({ report }: { report: ReportData }) {
  const who = report.n ? `${report.n}'s` : 'A student\'s';
  return (
    <article className="print-area space-y-5" aria-labelledby="report-title">
      <h1 id="report-title" className="text-2xl font-bold text-stone-900 dark:text-stone-100">{who} StudyBud progress</h1>
      <p className="text-stone-700 dark:text-stone-300">Made on {new Date(report.at).toLocaleDateString()}</p>
      {report.days && (
        <section aria-labelledby="r-days">
          <h2 id="r-days" className="font-bold text-lg">Study days this week: {report.days.filter((d) => d.done).length} of 7</h2>
          <ul className="flex flex-wrap gap-2 mt-2">
            {report.days.map((d, i) => (
              <li key={i} className={`rounded-xl border-2 px-3 py-1 font-semibold ${d.done ? 'bg-emerald-700 text-white border-emerald-800' : 'border-stone-400'}`}>
                {d.label.slice(0, 3)}: {d.done ? 'studied' : 'rest'}
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.scores && (
        <section aria-labelledby="r-scores">
          <h2 id="r-scores" className="font-bold text-lg">Recent quizzes</h2>
          {report.scores.length === 0 ? <p>None yet.</p> : (
            <ul className="list-disc pl-6 space-y-1">
              {report.scores.map((q, i) => <li key={i}>{q.t}: {q.s} out of {q.o} ({new Date(q.d).toLocaleDateString()})</li>)}
            </ul>
          )}
        </section>
      )}
      {report.topics && (
        <section aria-labelledby="r-topics">
          <h2 id="r-topics" className="font-bold text-lg">Things studied recently</h2>
          {report.topics.length === 0 ? <p>None yet.</p> : <ul className="list-disc pl-6 space-y-1">{report.topics.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        </section>
      )}
      {report.concepts && (
        <section aria-labelledby="r-concepts">
          <h2 id="r-concepts" className="font-bold text-lg">Ideas to practise a little more</h2>
          {report.concepts.length === 0 ? <p>Nothing at the moment. Great work.</p> : <ul className="list-disc pl-6 space-y-1">{report.concepts.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        </section>
      )}
      <p className="text-stone-700 dark:text-stone-300">Shared by the student. It does not include their notes or answers.</p>
    </article>
  );
}
