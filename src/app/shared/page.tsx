'use client';
import { useSyncExternalStore } from 'react';
import ReportView from '@/components/ReportView';
import { decodeReport, ReportData } from '@/lib/progressReport';

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export default function SharedReportPage() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => '');
  const report: ReportData | null = hash ? decodeReport(hash) : null;
  return (
    <main id="main-content" className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <meta name="robots" content="noindex, nofollow" />
      {report ? (
        <>
          <ReportView report={report} />
          <div className="no-print flex flex-wrap gap-3">
            <button type="button" onClick={() => window.print()} className="px-5 rounded-xl bg-indigo-700 text-white font-bold border-2 border-indigo-900 cursor-pointer">Print or save as PDF</button>
            <a href="/" className="inline-flex items-center px-5 rounded-xl border-2 border-stone-500 font-semibold">Open StudyBud</a>
          </div>
        </>
      ) : (
        <section>
          <h1 className="text-2xl font-bold">No report found</h1>
          <p className="mt-2">This link is missing its report, or it was changed. Ask the student to share it again.</p>
          <a href="/" className="inline-flex items-center mt-4 px-5 rounded-xl border-2 border-stone-500 font-semibold">Open StudyBud</a>
        </section>
      )}
    </main>
  );
}
