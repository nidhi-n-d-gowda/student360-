const VARIANT_CLASSES = {
  present: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  verified: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  completed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  partial: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  ongoing: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  absent: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  overdue: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const classes =
    VARIANT_CLASSES[key] ||
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${classes}`}>
      {status}
    </span>
  );
}
