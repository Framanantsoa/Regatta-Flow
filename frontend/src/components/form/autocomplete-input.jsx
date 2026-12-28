import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
});

export function AutocompleteInput({
  id,
  name,
  label,
  value,
  onChange,
  onSelectSuggestion,
  lookupEndpoint,
  placeholder = '',
  error = '',
  required = false,
  disabled = false,
  minChars = 1,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const skipFetchRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsFocused(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Only fetch/open while the user is actively focused on this input
    if (!lookupEndpoint || disabled || !isFocused) return;

    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }

    const query = String(value ?? '').trim();
    if (query.length < minChars) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(lookupEndpoint, { params: { name: query } });
        const list = res.data?.data ?? res.data ?? [];
        setSuggestions(Array.isArray(list) ? list : []);
        setIsOpen(true);
        setActiveIndex(-1);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [value, lookupEndpoint, minChars, disabled, isFocused]);

  const handleSelect = (item) => {
    skipFetchRef.current = true;
    setIsOpen(false);
    setActiveIndex(-1);
    onChange({ target: { name, value: item.name } });
    if (onSelectSuggestion) {
      onSelectSuggestion(item);
    }
  };

  const handleClear = () => {
    setSuggestions([]);
    setIsOpen(false);
    setActiveIndex(-1);
    onChange({ target: { name, value: '' } });
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const hasValue = String(value ?? '').length > 0;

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

  return (
    <div className="field" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <label
          htmlFor={id}
          className="label is-size-7 has-text-weight-semibold has-text-grey-darker mb-1"
          style={{ letterSpacing: '0.01em' }}
        >
          {label} {required && <span className="has-text-danger">*</span>}
        </label>
      )}

      <div
        className={`control has-icons-left ${hasValue && !disabled ? 'has-icons-right' : ''} ${
          loading ? 'is-loading' : ''
        }`}
      >
        <input
          id={id}
          name={name}
          type="text"
          autoComplete="off"
          className={`input has-text-dark ${error ? 'is-danger' : ''}`}
          placeholder={placeholder}
          value={value ?? ''}
          onChange={(e) => {
            onChange(e);
            if (String(e.target.value).trim().length >= minChars) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            setIsFocused(true);
            if (suggestions.length > 0) setIsOpen(true);
          }}
          onBlur={() => {
            setIsFocused(false);
            setIsOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          style={{
            border: `1px solid ${borderColor}`,
            borderRadius: '10px',
            backgroundColor: disabled ? '#f8fafc' : '#ffffff',
            boxShadow,
            fontSize: '0.925rem',
            height: '2.55rem',
            transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
          }}
        />

        <span
          className="icon is-small is-left"
          style={{
            color: isFocused ? '#485fc7' : '#94a3b8',
            transition: 'color 0.18s ease',
          }}
        >
          <MagnifyingGlassIcon style={{ width: '1rem', height: '1rem' }} />
        </span>

        {hasValue && !disabled && !loading && (
          <span
            className="icon is-small is-right is-clickable"
            style={{ pointerEvents: 'auto', color: '#94a3b8' }}
            onMouseDown={(e) => {
              e.preventDefault();
              handleClear();
            }}
            title="Clear"
          >
            <XMarkIcon style={{ width: '0.95rem', height: '0.95rem' }} />
          </span>
        )}
      </div>

      {isOpen && isFocused && suggestions.length > 0 && (
        <div
          className="p-1 mt-1"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            zIndex: 30,
            maxHeight: '13.5rem',
            overflowY: 'auto',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -4px rgba(15, 23, 42, 0.04)',
          }}
        >
          {suggestions.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${item.id ?? item.name}-${idx}`}
                type="button"
                className="is-flex is-align-items-center is-justify-content-space-between px-3 py-2"
                style={{
                  width: '100%',
                  border: 'none',
                  borderRadius: '7px',
                  backgroundColor: isActive ? '#eef2ff' : 'transparent',
                  color: isActive ? '#3730a3' : '#1e293b',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  textAlign: 'left',
                  transition: 'background-color 0.12s ease',
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
              >
                <span className="has-text-weight-medium">{item.name}</span>
                {item.id != null && (
                  <span
                    className="tag is-rounded is-size-7"
                    style={{
                      backgroundColor: isActive ? '#e0e7ff' : '#f1f5f9',
                      color: isActive ? '#4338ca' : '#64748b',
                      height: '1.35rem',
                    }}
                  >
                    #{item.id}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="help is-danger mt-1">{error}</p>}
    </div>
  );
}

export default AutocompleteInput;
