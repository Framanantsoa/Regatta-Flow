export function DetailHeader({
  badge,
  badgeClassName = 'tag is-info is-light has-text-weight-semibold mb-2',
  title,
  titleClassName = 'title is-3 has-text-info mb-1',
  subtitle,
  actions = null,
  className = 'level mb-4 pb-3',
  style,
}) {
  return (
    <div
      className={className}
      style={{
        borderBottom: '1px solid #edf2f7',
        ...style,
      }}
    >
      <div className="level-left">
        <div>
          {badge && <span className={badgeClassName}>{badge}</span>}

          {title && <h1 className={titleClassName}>{title}</h1>}

          {subtitle && (
            <p className="has-text-grey is-size-7">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && <div className="level-right">{actions}</div>}
    </div>
  );
}
