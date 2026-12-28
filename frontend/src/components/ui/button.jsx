import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router';

const VARIANT_CLASSES = {
    primary: 'is-info has-text-white',
    secondary: 'is-link is-light has-text-link-dark',
    infoLink: 'is-info has-text-link',
    lightOutlined: 'is-light is-outlined',
    ghost: 'is-ghost has-text-link-dark',
    success: 'is-success has-text-white',
    warning: 'is-warning has-text-dark',
    danger: 'is-danger has-text-white',
};

/**
 * Reusable Bulma button supporting React Router links, native buttons,
 * optional icons, and consistent maritime color variants.
 *
 * @param {object} props
 * @param {string} [props.to] - React Router path (renders <Link> when set)
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Button type when `to` is omitted
 * @param {'primary' | 'secondary' | 'infoLink' | 'ghost' | 'success' | 'warning' | 'danger'} [props.variant='primary']
 * @param {string} [props.colorClass] - Optional custom Bulma color/text override (e.g. "is-info has-text-link")
 * @param {string} [props.size=''] - Optional Bulma size class (e.g. "is-small", "is-medium")
 * @param {import('react').ComponentType<any>} [props.icon] - Optional Heroicon component
 * @param {string} [props.className=''] - Extra utility classes
 * @param {import('react').ReactNode} [props.children] - Button text/label
 */
export function Button({
  to,
  type = 'button',
  variant = 'primary',
  colorClass,
  size = '',
  icon: Icon,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
    const resolvedColors = colorClass ?? VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
    const isDisabled = Boolean(loading || disabled);

    const classes = [
        'button',
        resolvedColors,
        size,
        loading ? 'is-loading' : '',
        'has-text-weight-semibold',
        'mb-0',
        'px-4',
        className,
    ]
    .filter(Boolean)
    .join(' ');

    const content = (<>
        {Icon && (
            <span className="icon is-small">
                <Icon style={{ width: '1rem', height: '1rem' }} 
                 strokeWidth={2} 
                 aria-hidden="true" 
                />
            </span>
        )}
        {children && <span>{children}</span>}
    </>);

    if (to) {
        return (
            <Link
                to={to}
                className={classes}
                aria-disabled={isDisabled || undefined}
                {...rest}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type={type}
            className={classes}
            disabled={isDisabled}
            {...rest}
        >
            {content}
        </button>
    );
}


export function BackButton({ 
    backLabel = 'Back', to = "/", state
}) {
    return (
        <div className="mb-4">
          <Link to={to} state={state} className="button is-light is-small">
            <span className="icon is-small">
              <ArrowLeftIcon />
            </span>
            <span>{backLabel}</span>
          </Link>
        </div>
    );
}
