const statusVariants = {
  pending: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
  approved: 'bg-green-100 text-green-800 border border-green-300',
  rejected: 'bg-red-100 text-red-800 border border-red-300',
  not_submitted: 'bg-gray-100 text-gray-500 border border-gray-200',
  deadline_passed: 'bg-orange-100 text-orange-800 border border-orange-300',
};

const statusLabels = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  not_submitted: 'Not Submitted',
  deadline_passed: 'Deadline Passed',
};

const tierVariants = {
  above_10lpa: 'bg-emerald-500 text-white',
  above_5lpa: 'bg-blue-500 text-white',
  upto_5lpa: 'bg-amber-400 text-white',
  not_eligible: 'bg-red-400 text-white',
};

const tierLabels = {
  above_10lpa: 'Above 10 LPA',
  above_5lpa: 'Above 5 LPA',
  upto_5lpa: 'Upto 5 LPA',
  not_eligible: 'Not Eligible Yet',
};

const tierEmojis = {
  above_10lpa: '🟢',
  above_5lpa: '🔵',
  upto_5lpa: '🟡',
  not_eligible: '🔴',
};

export function StatusBadge({ status, note, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${statusVariants[status] || statusVariants.not_submitted} ${className}`}
    >
      {statusLabels[status] || status}
      {status === 'approved' && ' ✓'}
      {status === 'rejected' && note && (
        <span className="ml-1 font-normal opacity-80">: {note}</span>
      )}
    </span>
  );
}

export function TierBadge({ tier, size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-1.5 text-sm',
    lg: 'px-6 py-2.5 text-base',
    xl: 'px-8 py-3 text-lg',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full font-bold tracking-wide shadow-sm ${tierVariants[tier] || tierVariants.not_eligible} ${sizeClasses[size]} ${className}`}
    >
      <span>{tierEmojis[tier]}</span>
      {tierLabels[tier] || 'Unknown'}
    </span>
  );
}

export function CountBadge({ count, variant = 'primary', className = '' }) {
  const variants = {
    primary: 'bg-primary-500 text-white',
    danger: 'bg-red-500 text-white',
    warning: 'bg-amber-500 text-white',
    success: 'bg-emerald-500 text-white',
    muted: 'bg-surface-200 text-surface-700',
  };

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${variants[variant]} ${className}`}
    >
      {count}
    </span>
  );
}
