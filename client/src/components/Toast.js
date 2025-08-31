// Toast.js
import React, { useState, useEffect } from 'react';
import '../styles/components.css';

let toastId = 0;

const useToastState = () => {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'info', duration = 5000) => {
        const id = ++toastId;
        const toast = { id, message, type, duration };

        setToasts(prev => [...prev, toast]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }

        return id;
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    return { toasts, addToast, removeToast };
};

let globalAddToast = null;

export const toast = {
    success: (message, duration) => globalAddToast?.(message, 'success', duration),
    error: (message, duration) => globalAddToast?.(message, 'error', duration),
    info: (message, duration) => globalAddToast?.(message, 'info', duration),
    warning: (message, duration) => globalAddToast?.(message, 'warning', duration),
};

const ToastItem = ({ toast, onRemove }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove(toast.id);
        }, toast.duration);

        return () => clearTimeout(timer);
    }, [toast.id, toast.duration, onRemove]);

    return (
        <div className={`toast toast-${toast.type}`}>
            <div className="toast-content">
                <span className="toast-message">{toast.message}</span>
                <button
                    className="toast-close"
                    onClick={() => onRemove(toast.id)}
                >
                    ×
                </button>
            </div>
        </div>
    );
};

const Toast = () => {
    const { toasts, addToast, removeToast } = useToastState();

    useEffect(() => {
        globalAddToast = addToast;
        return () => {
            globalAddToast = null;
        };
    }, [addToast]);

    return (
        <div className="toast-container">
            {toasts.map(toast => (
                <ToastItem
                    key={toast.id}
                    toast={toast}
                    onRemove={removeToast}
                />
            ))}
        </div>
    );
};
export default Toast;