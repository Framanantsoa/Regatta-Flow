import { useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

export function FormSelect({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error = '',
  required = false,
  disabled = false,
  iconLeft: IconLeft = null,
}) {
    const [isFocused, setIsFocused] = useState(false);

    const borderColor = error ? '#f14668' : isFocused
     ? '#485fc7' : '#e2e8f0';

    const boxShadow = error ? '0 0 0 3px rgba(241, 70, 104, 0.12)'
     : isFocused 
     ? '0 0 0 3px rgba(72, 95, 199, 0.12)'
        : '0 1px 2px rgba(15, 23, 42, 0.03)';

  return (
    <div className="field">
      {label && (
        <label
          htmlFor={id}
          className="label is-size-7 has-text-weight-semibold has-text-grey-darker mb-1"
          style={{ letterSpacing: '0.01em' }}
        >
          {label} {required && <span className="has-text-danger">*</span>}
        </label>
      )}

      <div className={`control ${IconLeft ? 'has-icons-left' : ''}`}>
        <div
          className={`select is-fullwidth ${error ? 'is-danger' : ''}`}
          style={{ position: 'relative' }}
        >
          <select
            id={id}
            name={name}
            value={value ?? ''}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              width: '100%',
              height: '2.55rem',
              paddingRight: '2.25rem',
              paddingLeft: IconLeft ? '2.5rem' : '0.85rem',
              border: `1px solid ${borderColor}`,
              borderRadius: '10px',
              backgroundColor: disabled ? '#f8fafc' : '#ffffff',
              color: value ? '#1e293b' : '#94a3b8',
              boxShadow,
              fontSize: '0.925rem',
              transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
            }}
          >
            {placeholder && (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="custom-select-option"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {IconLeft && (
          <span
            className="icon is-small is-left"
            style={{
              color: isFocused ? '#485fc7' : '#94a3b8',
              transition: 'color 0.18s ease',
            }}
          >
            <IconLeft style={{ width: '1rem', height: '1rem' }} />
          </span>
        )}
      </div>

      {error && <p className="help is-danger mt-1">{error}</p>}
    </div>
  );
}

export default FormSelect;
