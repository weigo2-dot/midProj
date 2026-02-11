import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface ToastMessage {
    id: string;
    message: string;
    type: 'error' | 'success' | 'info';
}

interface ToastProps {
    toast: ToastMessage;
    onRemove: (id: string) => void;
}

export function Toast({ toast, onRemove }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setIsVisible(true));
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(() => onRemove(toast.id), 300);
        }, 3000);
        return () => clearTimeout(timer);
    }, [toast.id, onRemove]);

    const bgColors = {
        error: 'bg-red-500/90 border-red-600',
        success: 'bg-emerald-500/90 border-emerald-600',
        info: 'bg-blue-500/90 border-blue-600',
    };

    return (
        <div className={`flex items-center justify-between p-4 mb-2 rounded-lg border shadow-lg backdrop-blur-sm text-white transition-all duration-300 transform ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'} ${bgColors[toast.type]}`}>
            <span className="text-sm font-medium">{toast.message}</span>
            <button onClick={() => { setIsVisible(false); setTimeout(() => onRemove(toast.id), 300); }} className="ml-4 hover:opacity-75">
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}

export function ToastContainer({ toasts, removeToast }: { toasts: ToastMessage[], removeToast: (id: string) => void }) {
    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col items-end pointer-events-none">
            <div className="pointer-events-auto">
                {toasts.map(toast => (
                    <Toast key={toast.id} toast={toast} onRemove={removeToast} />
                ))}
            </div>
        </div>
    );
}