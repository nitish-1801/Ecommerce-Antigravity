const VARIANT_STYLES = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export default function StatusBadge({ children, variant = 'neutral' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.neutral
      }`}
    >
      {children}
    </span>
  );
}
