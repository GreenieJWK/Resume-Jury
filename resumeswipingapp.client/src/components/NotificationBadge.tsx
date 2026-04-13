import type { ReactNode } from 'react';

type NotificationBadgeProps = {
    count: number | null;
    label?: string;
    hideZero?: boolean;
    children: ReactNode;
    containerClassName?: string;
    badgeClassName?: string;
};

const NotificationBadge = ({
    count,
    label = 'Notifications',
    hideZero = true,
    children,
    containerClassName = 'position-relative d-inline-flex align-items-center',
    badgeClassName = 'position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger text-light border border-danger border-2 border-body shadow-sm fw-semibold'
}: NotificationBadgeProps) => {
    const safeCount = count ?? 0;
    const shouldShowBadge = count !== null && (!hideZero || safeCount > 0);

    return (
        <span className={containerClassName} aria-label={label}>
            {children}
            {shouldShowBadge && (
                <span className={badgeClassName}>
                    {safeCount}
                    <span className="visually-hidden">{label}</span>
                </span>
            )}
        </span>
    );
};

export default NotificationBadge;