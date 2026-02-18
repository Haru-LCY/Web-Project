import React, { useState } from 'react';
import {Address} from "Plugins/UserService/Objects/Address";



// 定义组件的 props 类型
type AddressSelectionModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (selectedAddress: Address) => void;
    addresses: Address[];
    error?: string | null;
    isSubmitting: boolean;
}

/**
 * 地址选择弹窗组件
 */
const AddressSelectionModal = ({
                                   isOpen,
                                   onClose,
                                   onSubmit,
                                   addresses,
                                   error,
                                   isSubmitting,
                               }: AddressSelectionModalProps) => {
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

    // 如果未打开，则不渲染任何内容
    if (!isOpen) {
        return null;
    }

    // 处理提交事件
    const handleSubmit = () => {
        if (!selectedAddressId) {
            alert("请选择一个收货地址！");
            return;
        }
        const selectedAddress = addresses.find(addr => addr.addressID === selectedAddressId);
        if (selectedAddress) {
            onSubmit(selectedAddress);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
            <div
                className="p-6 rounded-xl shadow-2xl w-full max-w-lg mx-4"
                style={{ backgroundColor: '#fffaf5', border: '1.5px solid #e9d5c3' }}
            >
                <h2 className="text-2xl font-bold mb-5" style={{ color: '#63461f', fontFamily: 'STYuanti, 华文幼圆, sans-serif' }}>
                    选择收货地址
                </h2>

                {/* 错误信息展示 */}
                {error && <div className="text-red-500 mb-4 text-center">{error}</div>}

                {/* 地址列表 */}
                <div className="space-y-3 max-h-60 overflow-y-auto mb-6 pr-2">
                    {addresses.length > 0 ? (
                        addresses.map((address) => (
                            <div
                                key={address.addressID}
                                onClick={() => setSelectedAddressId(address.addressID)}
                                className={`p-4 border rounded-lg cursor-pointer transition-all`}
                                style={
                                    selectedAddressId === address.addressID
                                        ? {
                                            borderColor: '#a3754e',
                                            background: '#fff3e3',
                                            boxShadow: '0 0 0 2px #a3754e55'
                                        }
                                        : {
                                            borderColor: '#e9d5c3',
                                            background: '#fffaf5'
                                        }
                                }
                            >
                                <p className="font-semibold" style={{ color: '#63461f' }}>{address.detail}</p>
                                <p className="text-sm" style={{ color: '#a3754e' }}>{address.region}</p>
                            </div>
                        ))
                    ) : (
                        !error && <p className="text-center text-gray-500">没有可用的地址。请先到个人中心添加地址。</p>
                    )}
                </div>

                {/* 操作按钮 */}
                <div className="flex justify-end space-x-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 rounded-full font-bold transition-colors"
                        style={{
                            backgroundColor: '#dbb563',
                            color: '#fff',
                            border: 'none'
                        }}
                    >
                        取消
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!addresses.length || isSubmitting}
                        className="px-5 py-2 rounded-full font-bold transition-colors disabled:opacity-50"
                        style={{
                            backgroundColor: (!addresses.length || isSubmitting) ? '#cccccc' : '#a3754e',
                            color: '#fff',
                            border: 'none'
                        }}
                    >
                        {isSubmitting ? '提交中...' : '提交订单'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddressSelectionModal;