// CartPage.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getUserToken } from 'Globals/GlobalStore';
import ScrollingBackground from '../../components/ScrollingBackground';
import CustomModal from '../../components/CustomModal';
import ClickAnimation from '../../components/ClickAnimation';
import AddressSelectionModal from '../../components/AddressSelectionModal';
import { AddressPagePath } from 'Pages/AddressPage';
import { OrderListPagePath } from 'Pages/Order/OrderListPage';
import { AddOrderMessage } from 'Plugins/OrderService/APIs/AddOrderMessage';
import { DeleteCartMessage } from 'Plugins/CakeService/APIs/DeleteCartMessage';
import { Address } from 'Plugins/UserService/Objects/Address';
import { CartItem } from 'Plugins/CakeService/Objects/CartItem';
import {
    fetchCartItems,
    handleDeleteItem,
    handleMinusOneItem,
    handleAddOneItem,
    handleCheckout,
} from './CartPageHandlers';

export const CartPagePath = '/cart';

type ModalState = {
    open: boolean;
    title?: string;
    content: React.ReactNode;
    onConfirm?: () => void;
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
    isSubmitting?: boolean;
};

export default function CartPage() {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedItems, setSelectedItems] = useState<Record<string, boolean>>({});
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [addressError, setAddressError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [modal, setModal] = useState<ModalState>({ open: false, content: '' });

    const showAlert = (content: React.ReactNode, title = '提示', onConfirm?: () => void) => {
        setModal({
            open: true,
            title,
            content: typeof content === 'string' ? <span>{content}</span> : content,
            onConfirm: onConfirm || (() => setModal(m => ({ ...m, open: false }))),
            showCancel: !!onConfirm,
        });
    };

    const navigate = useNavigate();
    const userToken = getUserToken();

    useEffect(() => {
        if (!userToken) {
            setError('请先登录！');
            setLoading(false);
            return;
        }
        fetchCartItems(userToken, setCartItems, setError, setLoading);
    }, [userToken]);

    const handleSubmitOrder = (selectedAddress: Address) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        const itemsForOrder = cartItems
            .filter(item => selectedItems[item.productID])
            .map(item => ({
                productID: item.productID,
                name: item.name,
                price: item.price,
                number: item.number,
            }));
        new AddOrderMessage(userToken, itemsForOrder, selectedAddress).send(
            (result: string) => {
                showAlert(<span>订单提交成功！<br />订单号: <b>{result}</b></span>, '订单成功');
                setIsAddressModalOpen(false);
                const deletePromises = itemsForOrder.map(item =>
                    new Promise<void>(resolve => {
                        new DeleteCartMessage(userToken, item.productID).send(
                            () => resolve(),
                            () => resolve()
                        );
                    })
                );
                Promise.all(deletePromises).finally(() => {
                    setSelectedItems({});
                    fetchCartItems(userToken, setCartItems, setError, setLoading);
                    setIsSubmitting(false);
                });
            },
            (err: any) => {
                showAlert(`订单提交失败: ${err.message || '发生未知错误'}`, '订单失败');
                setIsSubmitting(false);
            }
        );
    };

    const handleSelectItemToggle = (productID: string) => {
        setSelectedItems(prevSelected => ({
            ...prevSelected,
            [productID]: !prevSelected[productID],
        }));
    };

    const totalPrice = useMemo(() => {
        return cartItems.reduce((total, item) => {
            if (selectedItems[item.productID]) {
                return total + item.price * item.number;
            }
            return total;
        }, 0);
    }, [cartItems, selectedItems]);

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <div className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12">
                    <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h1 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="cart" className="mr-3 text-3xl">🛒</span>
                                我的购物车
                            </h1>
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => navigate(AddressPagePath)}
                                    className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300 flex items-center"
                                    style={{ backgroundColor: '#a3754e' }}
                                >
                                    地址列表
                                </button>
                                <button
                                    onClick={() => navigate(OrderListPagePath)}
                                    className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300 flex items-center"
                                    style={{ backgroundColor: '#a3754e' }}
                                >
                                    查看所有订单
                                </button>
                                <button
                                    onClick={() => navigate(-1)}
                                    className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300"
                                    style={{ borderColor: '#a3754e', color: '#a3754e' }}
                                >
                                    返回上一页
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            {loading && <div className="text-center p-10">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div>
                                <p className="text-gray-500">正在加载购物车...</p>
                            </div>}
                            {error && !loading && <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                                <p className="text-xl">⚠️ {error}</p>
                            </div>}
                            {!loading && !error && (
                                <div>
                                    {cartItems.length > 0 ? (
                                        <div className="space-y-4">
                                            {cartItems.map(item => (
                                                <motion.div
                                                    key={item.productID}
                                                    className="rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white"
                                                    style={{ backgroundColor: '#fff3e3' }}
                                                    initial={{ y: 20, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    transition={{ duration: 0.5 }}
                                                >
                                                    <div className="p-5 flex items-center">
                                                        <div className="mr-4 relative flex items-center justify-center">
                                                            <input
                                                                type="checkbox"
                                                                className="opacity-0 absolute h-5 w-5 cursor-pointer"
                                                                checked={selectedItems[item.productID] || false}
                                                                onChange={() => handleSelectItemToggle(item.productID)}
                                                            />
                                                            <div
                                                                onClick={() => handleSelectItemToggle(item.productID)}
                                                                className="h-5 w-5 rounded border flex items-center justify-center cursor-pointer"
                                                                style={{
                                                                    borderColor: '#e3a509',
                                                                    backgroundColor: selectedItems[item.productID] ? '#e3a509' : 'white',
                                                                }}
                                                            >
                                                                {selectedItems[item.productID] && (
                                                                    <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex-grow">
                                                            <div className="font-bold text-lg text-gray-800">商品: {item.name}</div>
                                                            <div className="text-sm text-amber-700 mt-1 bg-amber-100 px-2 py-1 rounded-full inline-block">
                                                                单价: ¥{item.price.toFixed(2)}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 ml-6">
                                                            <button
                                                                onClick={() => handleMinusOneItem(userToken, item.productID, () => fetchCartItems(userToken, setCartItems, setError, setLoading), showAlert)}
                                                                className="text-white font-bold py-1 px-3 rounded-md transition-colors duration-200"
                                                                style={{ backgroundColor: '#dbb563' }}
                                                            >
                                                                -
                                                            </button>
                                                            <span className="text-gray-800 font-semibold w-16 text-center">数量: {item.number}</span>
                                                            <button
                                                                onClick={() => handleAddOneItem(userToken, item.productID, () => fetchCartItems(userToken, setCartItems, setError, setLoading), showAlert)}
                                                                className="text-white font-bold py-1 px-3 rounded-md transition-colors duration-200"
                                                                style={{ backgroundColor: '#dbb563' }}
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                        <div className="ml-6">
                                                            <button
                                                                onClick={() => handleDeleteItem(userToken, item.productID, () => fetchCartItems(userToken, setCartItems, setError, setLoading), showAlert, setSelectedItems)}
                                                                className="text-white font-bold py-1 px-3 rounded-md transition-colors duration-200"
                                                                style={{ backgroundColor: '#a14545' }}
                                                            >
                                                                删除
                                                            </button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center p-8 bg-amber-50 rounded-lg">
                                            <p className="text-amber-700">购物车是空的</p>
                                        </div>
                                    )}

                                    {cartItems.length > 0 && (
                                        <div
                                            className="flex justify-end items-center p-6 mt-4 rounded-b-lg border-t"
                                            style={{ borderColor: '#e9d5c3', backgroundColor: '#fffaf5' }}
                                        >
                                            <div className="text-xl font-bold text-gray-800 mr-8">
                                                勾选商品总价: <span className="text-red-600">¥{totalPrice.toFixed(2)}</span>
                                            </div>
                                            <button
                                                onClick={() => handleCheckout(userToken, setAddresses, setAddressError, setIsAddressModalOpen)}
                                                disabled={totalPrice === 0 || isSubmitting}
                                                className="px-6 py-2 text-white rounded-full hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
                                                style={{ backgroundColor: totalPrice === 0 || isSubmitting ? '#cccccc' : '#a3754e' }}
                                            >
                                                {isSubmitting ? '正在提交...' : '结算'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <AddressSelectionModal
                        isOpen={isAddressModalOpen}
                        onClose={() => setIsAddressModalOpen(false)}
                        onSubmit={handleSubmitOrder}
                        addresses={addresses}
                        error={addressError}
                        isSubmitting={isSubmitting}
                    />
                </div>
                <CustomModal
                    isOpen={modal.open}
                    title={modal.title}
                    content={modal.content}
                    onClose={() => setModal(m => ({ ...m, open: false }))}
                    onConfirm={modal.onConfirm}
                    showCancel={modal.showCancel}
                    confirmText={modal.confirmText}
                    cancelText={modal.cancelText}
                    isSubmitting={modal.isSubmitting}
                />
            </ScrollingBackground>
        </ClickAnimation>
    );
}