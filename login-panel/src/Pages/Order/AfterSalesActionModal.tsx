import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

type AfterSalesActionModalProps ={
    isOpen: boolean;
    onClose: () => void;
    onSubmit: () => void;
    feedback: string;
    setFeedback: (value: string) => void;
    buyerAmount: number | string;
    setBuyerAmount: (val: number | string) => void;
    riderAmount: number | string;
    setRiderAmount: (val: number | string) => void;
    title: string;
    loading: boolean;
    actionType: 'complete' | 'reject' | null; // Added to conditionally render fields
}

const AfterSalesActionModal = ({
                                   isOpen,
                                   onClose,
                                   onSubmit,
                                   feedback,
                                   setFeedback,
                                   title,
                                   loading,
                                   buyerAmount,
                                   setBuyerAmount,
                                   riderAmount,
                                   setRiderAmount,
                                   actionType // Destructure new prop
                               }: AfterSalesActionModalProps) => {
    if (!isOpen) return null;

    const handleAmountChange = (setter: (val: number | string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value === '' || /^\d*\.?\d*$/.test(value)) {
            setter(value);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <motion.div
                style={{ backgroundColor: '#f7ecdf' }}
                className="rounded-2xl shadow-2xl p-8 w-full max-w-lg"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                        <span role="img" aria-label="dialog-icon" className="mr-3 text-3xl">💬</span>
                        {title}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-6">
                    <div>
                        <label htmlFor="feedback" className="block text-md font-semibold text-gray-700 mb-2">商家处理反馈</label>
                        <textarea
                            id="feedback"
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="请详细说明您的处理意见或结果..."
                            className="w-full h-36 p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all duration-300"
                        />
                    </div>

                    {actionType === 'complete' && (
                        <>
                            <div>
                                <label htmlFor="buyerAmount" className="block text-md font-semibold text-gray-700 mb-2">退款给买家 (元)</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">¥</span>
                                    <input
                                        id="buyerAmount"
                                        type="text"
                                        value={buyerAmount}
                                        onChange={handleAmountChange(setBuyerAmount)}
                                        placeholder="输入退款金额"
                                        className="w-full pl-8 pr-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all duration-300"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="riderAmount" className="block text-md font-semibold text-gray-700 mb-2">罚款骑手 (元)</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">¥</span>
                                    <input
                                        id="riderAmount"
                                        type="text"
                                        value={riderAmount}
                                        onChange={handleAmountChange(setRiderAmount)}
                                        placeholder="输入罚款金额"
                                        className="w-full pl-8 pr-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all duration-300"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex justify-end space-x-4 mt-8">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-6 py-2 text-md font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                    >
                        取消
                    </button>
                    <button
                        onClick={onSubmit}
                        disabled={loading}
                        className="px-6 py-2 text-md font-semibold text-white rounded-lg hover:opacity-90 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        style={{ backgroundColor: '#a3754e' }}
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                提交中...
                            </>
                        ) : '确认提交'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default AfterSalesActionModal;
