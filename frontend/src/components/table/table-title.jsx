export function TabTitle({
    badgeText = '',
    title = 'Data list',
    subtitle = '',
}) {
    return (
        <div className="mb-4-mobile mb-5-tablet">
            {badgeText && (
                <span className="tag is-info is-light is-rounded has-text-weight-semibold mb-1-mobile mb-2-tablet">
                    {badgeText}
                </span>
            )}

            <h1 className="title is-3-tablet is-5-mobile has-text-link-dark mb-1">
                {title}
            </h1>

            {subtitle && (
                <p className="is-size-6-tablet is-size-7-mobile has-text-grey-dark">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
