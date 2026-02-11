import { useState, useCallback } from 'react';

interface ModalConfig {
    title: string;
    message: string;
    onConfirm: () => void;
}

export function useModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [config, setConfig] = useState<ModalConfig>({
        title: '',
        message: '',
        onConfirm: () => {},
    });

    const openModal = useCallback((title: string, message: string, onConfirm: () => void) => {
        setConfig({ title, message, onConfirm });
        setIsOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        setIsOpen(false);
    }, []);

    return { isOpen, openModal, closeModal, config };
}

export default useModal;
