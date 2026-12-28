import { useState } from 'react';

export function FormInput({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  options = [],
  placeholder = '',
  error = '',
  required = false,
  disabled = false,
  rows = 3,
  step,
  min,
  max,
  iconLeft: IconLeft = null,
}) {
  const [isFocused, setIsFocused] = useState(false);

  const isTextarea = type === 'textarea';
  const isRadio = type === 'radio';

  const borderColor = error
    ? '#f14668'
    : isFocused
      ? '#485fc7'
      : '#e2e8f0';

  const boxShadow = error
    ? '0 0 0 3px rgba(241, 70, 104, 0.12)'
    : isFocused
      ? '0 0 0 3px rgba(72, 95, 199, 0.12)'
      : '0 1px 2px rgba(15, 23, 42, 0.03)';

  const sharedStyle = {
    border: `1px solid ${borderColor}`,
    borderRadius: '10px',
    backgroundColor: disabled ? '#f8fafc' : '#ffffff',
    boxShadow,
    fontSize: '0.925rem',
    transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
  };

  if (isRadio) {
    return (
      <div className="field">
        {label && (
          <label
            className="label is-size-7 has-text-weight-semibold has-text-grey-darker mb-1"
            style={{ letterSpacing: '0.01em' }}
          >
            {label} {required && <span className="has-text-danger">*</span>}
          </label>
        )}

        <div className="is-flex is-flex-wrap-wrap" style={{ gap: '0.5rem' }}>
          {options.map((opt) => {
            const optValue = String(opt.value ?? '');
            const selected = String(value ?? '') === optValue;

            return (
              <label
                key={optValue || opt.label}
                className={`is-flex is-align-items-center px-3 ${
                  disabled ? 'has-background-white-ter' : 'is-clickable'
                }`}
                style={{
                  height: '2.55rem',
                  border: error
                    ? '1px solid #f14668'
                    : selected
                      ? '1px solid #485fc7'
                      : '1px solid #e2e8f0',
                  borderRadius: '10px',
                  backgroundColor: selected ? '#eef2ff' : '#ffffff',
                  boxShadow: selected
                    ? '0 0 0 2px rgba(72, 95, 199, 0.1)'
                    : '0 1px 2px rgba(15, 23, 42, 0.03)',
                  transition: 'all 0.18s ease',
                }}
              >
                <input
                  id={`${id}_${optValue || 'none'}`}
                  type="radio"
                  name={name}
                  value={optValue}
                  checked={selected}
                  disabled={disabled}
                  onChange={() =>
                    onChange({ target: { name, value: opt.value } })
                  }
                  className="mr-2"
                />
                <span
                  className={`is-size-7 has-text-weight-semibold ${
                    selected ? 'has-text-link-dark' : 'has-text-dark'
                  }`}
                >
                  {opt.label}
                </span>
              </label>
            );
          })}
        </div>

        {error && <p className="help is-danger mt-1">{error}</p>}
      </div>
    );
  }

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
        {isTextarea ? (
          <textarea
            id={id}
            name={name}
            rows={rows}
            className={`textarea has-text-dark ${error ? 'is-danger' : ''}`}
            placeholder={placeholder}
            value={value ?? ''}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            style={{
              ...sharedStyle,
              minHeight: `${rows * 1.65 + 1.2}rem`,
            }}
          />
        ) : (
          <input
            id={id}
            name={name}
            type={type}
            step={step}
            min={min}
            max={max}
            className={`input has-text-dark ${error ? 'is-danger' : ''}`}
            placeholder={placeholder}
            value={value ?? ''}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            style={{
              ...sharedStyle,
              height: '2.55rem',
            }}
          />
        )}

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

export default FormInput;
