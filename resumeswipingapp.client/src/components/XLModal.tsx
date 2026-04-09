import React, { useId } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    disableClose?: boolean;
    title?: string;
    subtitle?: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    disableClose = false,
    title,
    subtitle,
    children,
}) => {
    const titleId = useId();

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop fade show"></div>
            <div
                className="modal show d-block"
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
            >
                <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" role="document">
                    <div className="modal-content shadow">
                        <div className="modal-header">
                            <div className="me-3">
                                {title && (
                                    <h2 id={titleId} className="modal-title h5 mb-1">
                                        {title}
                                    </h2>
                                )}
                                {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
                            </div>

                            {!disableClose && (
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Close"
                                    onClick={onClose}
                                ></button>
                            )}
                        </div>

                        <div className="modal-body">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Modal;