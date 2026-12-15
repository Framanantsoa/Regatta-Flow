import { CheckCircleIcon } from "@heroicons/react/24/outline";

export function DetailField({ 
  label, 
  value, 
  icon: Icon = CheckCircleIcon,
  className = 'column is-half px-5' 
}) {
  return (
    <div className={className}>
      <div
        className="is-flex is-align-items-center has-text-grey is-size-6"
        style={{ gap: '0.35rem' }}
      >
        {Icon && (
          <Icon aria-hidden="true"
            style={{ width: '1rem', height: '1rem', flexShrink: 0 }}
          />
        )}
        <span>{label}</span>
      </div>
      <p className="pl-2 mt-1 is-size-7 has-text-grey-dark">
        {value ?? '—'}
      </p>
    </div>
  );
}
