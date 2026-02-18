import React from 'react';

type CustomModalProps = {
    isOpen: boolean;
    title?: string;
    content: React.ReactNode;
    onClose: () => void;
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
    showCancel?: boolean;
    isSubmitting?: boolean;
};

const CustomModal: React.FC<CustomModalProps> = ({
                                                     isOpen, title, content, onClose, onConfirm, confirmText = '确定', cancelText = '取消', showCancel = false, isSubmitting = false
                                                 }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
            <div className="p-6 rounded-xl shadow-2xl w-full max-w-lg mx-4"
                 style={{ backgroundColor: '#fffaf5', border: '1.5px solid #e9d5c3' }}>
                {title && <h2 className="text-2xl font-bold mb-5" style={{ color: '#63461f', fontFamily: 'STYuanti, 华文幼圆, sans-serif' }}>{title}</h2>}
                <div className="mb-6">{content}</div>
                <div className="flex justify-end space-x-4">
                    {showCancel && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 rounded-full font-bold transition-colors"
                            style={{ backgroundColor: '#dbb563', color: '#fff', border: 'none' }}
                        >
                            {cancelText}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSubmitting}
                        className="px-5 py-2 rounded-full font-bold transition-colors disabled:opacity-50"
                        style={{ backgroundColor: isSubmitting ? '#cccccc' : '#a3754e', color: '#fff', border: 'none' }}
                    >
                        {isSubmitting ? '处理中...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomModal;