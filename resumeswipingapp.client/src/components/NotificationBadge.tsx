type NotificationBadgeProps = {
    count: number | null;
    label?: string;
    iconClassName?: string;
    hideZero?: boolean;
};

const NotificationBadge = ({
    count,
    label = 'Notifications',
    iconClassName = 'bi bi-bell-fill',
    hideZero = true
}: NotificationBadgeProps) => {
    const safeCount = count ?? 0;
    const shouldShowBadge = count !== null && (!hideZero || safeCount > 0);

    return (
        <span className="position-relative d-inline-flex align-items-center" aria-label={label}>
            <i className={iconClassName} aria-hidden="true"></i>
            {shouldShowBadge && (
                <span className="position-absolute top-0 start-100 translate-middle badge text-bg-danger rounded-pill">
                    {safeCount}
                    <span className="visually-hidden">{label}</span>
                </span>
            )}
        </span>
    );
};

export default NotificationBadge;