// useToast.js
import { useCallback } from 'react';

// This is a simple implementation that works with the global toast system
export const useToast = () => {
    const showToast = useCallback((message, type = 'info', duration = 5000) => {
        // This would integrate with your global toast system
        // For now, we'll use a simple console.log as fallback
        console.log(`Toast [${type}]: ${message}`);

        // In a real implementation, this would call a global toast service
        if (window.showToast) {
            window.showToast(message, type, duration);
        }
    }, []);

    const success = useCallback((message, duration) => {
        showToast(message, 'success', duration);
    }, [showToast]);

    const error = useCallback((message, duration) => {
        showToast(message, 'error', duration);
    }, [showToast]);

    const info = useCallback((message, duration) => {
        showToast(message, 'info', duration);
    }, [showToast]);

    const warning = useCallback((message, duration) => {
        showToast(message, 'warning', duration);
    }, [showToast]);

    return {
        showToast,
        success,
        error,
        info,
        warning
    };
};