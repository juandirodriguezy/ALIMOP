import { createContext, useContext, useState, useCallback } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState({
        show: false,
        message: '',
        variant: 'success', // 'success' | 'danger' | 'warning' | 'info'
        title: ''
    });

    const showToast = useCallback((message, variant = 'success', title = '') => {
        let defaultTitle = 'Aviso';
        if (variant === 'success') defaultTitle = 'Éxito';
        if (variant === 'danger') defaultTitle = 'Error';
        if (variant === 'warning') defaultTitle = 'Advertencia';
        if (variant === 'info') defaultTitle = 'Información';

        setToast({
            show: true,
            message,
            variant,
            title: title || defaultTitle
        });
    }, []);

    const hideToast = useCallback(() => {
        setToast(prev => ({ ...prev, show: false }));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}
            <ToastContainer 
                position="top-end" 
                className="p-3" 
                style={{ zIndex: 9999, position: 'fixed', top: 20, right: 20 }}
            >
                <Toast 
                    show={toast.show} 
                    onClose={hideToast} 
                    delay={4000} 
                    autohide
                    bg={toast.variant}
                    className="shadow-lg border-0"
                >
                    <Toast.Header closeButton>
                        <strong className="me-auto">{toast.title}</strong>
                    </Toast.Header>
                    <Toast.Body className={toast.variant === 'danger' || toast.variant === 'success' || toast.variant === 'dark' ? 'text-white' : ''}>
                        {toast.message}
                    </Toast.Body>
                </Toast>
            </ToastContainer>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        // Fallback seguro si se usa fuera del provider
        return {
            showToast: (msg) => console.log('Toast:', msg),
            hideToast: () => {}
        };
    }
    return context;
}
