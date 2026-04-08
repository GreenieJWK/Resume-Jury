import React from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    disableClose: boolean;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, disableClose, children }) => {
    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop fade show"></div>
            <div className="modal show d-block" tabIndex={-1} role="dialog">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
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