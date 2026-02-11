import { useState } from 'react';

export function useModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [config, setConfig] = useState({ title: '', message: '', onConfirm: () => {} });

    const openModal = (title: string, message: string, onConfirm: () => void) => {
        setConfig({ title, message, onConfirm });
        setIsOpen(true);
    };

    const closeModal = () => setIsOpen(false);

    return { isOpen, openModal, closeModal, config };
}