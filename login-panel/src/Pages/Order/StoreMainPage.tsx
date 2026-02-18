import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getUserToken } from "Globals/GlobalStore";
import ScrollingBackground from '../../components/ScrollingBackground';
import ClickAnimation from '../../components/ClickAnimation';
import CustomModal from '../../components/CustomModal';

// API 和 Class 定义
import { GetOrdersListMessage } from 'Plugins/OrderService/APIs/GetOrdersListMessage';
import { UpdateOrderInfoMessage } from 'Plugins/OrderService/APIs/UpdateOrderInfoMessage';
import { Order } from 'Plugins/OrderService/Objects/Order';
import { OrderItem } from 'Plugins/OrderService/Objects/OrderItem';
import { OrderStatus, orderStatusList } from 'Plugins/OrderService/Objects/OrderStatus';
import { GetCakeInfoMessage } from 'Plugins/CakeService/APIs/GetCakeInfoMessage';
import { Cake } from "Plugins/CakeService/Objects/Cake";
import { AfterSalesResponse } from "Plugins/OrderService/Objects/AfterSalesResponse";
import { GetAfterSalesMessage } from "Plugins/OrderService/APIs/GetAfterSalesMessage";
import { UpdateAfterSalesMessage } from 'Plugins/OrderService/APIs/UpdateAfterSalesMessage';
import { AfterSalesStatus } from "Plugins/OrderService/Objects/AfterSalesStatus";
import { AfterSalesMoneyMessage } from "Plugins/WalletService/APIs/AfterSalesMoneyMessage";

// 页面路径
import { InventoryManagementPagePath } from "Pages/Cake/InventoryPage";
import { mregisterPagePath } from "Pages/User/MRegisterPage";
import { RiderManagementPagePath } from "Pages/User/RiderManagePage";
import { StoreWalletPagePath } from "Pages/Wallet/StoreWalletPage";

export const StoreMainPagePath = "/store";

import AfterSalesActionModal from './AfterSalesActionModal';
import {useStoreMainHandlers} from "Pages/Order/StoreMainPageHandler";

export default function MerchantOrderPage() {

    const navigate = useNavigate();
    const userToken = getUserToken();

    const {
        orders,
        inventory,
        afterSalesData,
        loading,
        error,
        activeStatus,
        statusTabs,
        handleStatusChange,
        handleConfirmOrder,
        hasSufficientInventory,
        isModalOpen,
        modalLoading,
        currentOrderForAction,
        sellerFeedback,
        setSellerFeedback,
        actionType,
        buyerAmount,
        setBuyerAmount,
        riderAmount,
        setRiderAmount,
        modalMessage,
        setModalMessage,

        openAfterSalesModal: handleOpenAfterSalesModal,
        closeModal,
        handleCloseModal,
        handleAfterSalesSubmit,

        modalState,
        setModalState
    } = useStoreMainHandlers();

    const containerVariants = {
        hidden: {opacity: 0},
        visible: {opacity: 1, transition: {staggerChildren: 0.2}},
    };

    const itemVariants = {
        hidden: {y: 20, opacity: 0},
        visible: {y: 0, opacity: 1, transition: {duration: 0.5}},
    };

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <motion.div className="w-full" variants={containerVariants} initial="hidden" animate="visible">
                    <motion.div
                        className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12"
                        variants={itemVariants}
                    >
                        <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                            {/* Header and Navigation */}
                            <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                                <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                    <span role="img" aria-label="store" className="mr-3 text-3xl">🏪</span>
                                    商家订单管理
                                </h2>
                                <div className="flex space-x-4">
                                    <button onClick={() => navigate(InventoryManagementPagePath)} className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300" style={{ borderColor: '#a3754e', color: '#a3754e' }}>蛋糕库存管理</button>
                                    <button onClick={() => navigate(StoreWalletPagePath)} className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300" style={{ borderColor: '#a3754e', color: '#a3754e' }}>查看所有交易</button>
                                    <button onClick={() => navigate(RiderManagementPagePath)} className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300" style={{ borderColor: '#a3754e', color: '#a3754e' }}>查看所有骑手</button>
                                    <button onClick={() => navigate(mregisterPagePath)} className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300" style={{ borderColor: '#a3754e', color: '#a3754e' }}>添加骑手</button>
                                </div>
                            </div>

                            <div className="p-6">
                                {/* Status Tabs */}
                                <div className="flex space-x-2 border-b-2 mb-6 pb-2 overflow-x-auto" style={{ borderColor: '#e9d5c3' }}>
                                    {statusTabs.map(status => (
                                        <button key={status} onClick={() => handleStatusChange(status)} className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 focus:outline-none whitespace-nowrap ${activeStatus === status ? 'bg-amber-100 text-amber-700' : 'text-gray-600 hover:bg-gray-200'}`}>
                                            {status}
                                        </button>
                                    ))}
                                </div>

                                {/* Main Content */}
                                {loading ? (
                                    <div className="text-center p-10">
                                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div>
                                        <p className="text-gray-500">正在加载订单信息...</p>
                                    </div>
                                ) : error ? (
                                    <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                                        <p className="text-xl">⚠️ {error}</p>
                                    </div>
                                ) : orders.length > 0 ? (
                                    <div>
                                        {orders.map((order) => {
                                            const afterSalesList = afterSalesData.get(order.orderID);
                                            return (
                                                <motion.div
                                                    key={order.orderID}
                                                    className="rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6 p-6 transition-all duration-300 hover:shadow-lg hover:scale-[1.01]"
                                                    style={{ backgroundColor: '#fff3e3' }}
                                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                                                >
                                                    {/* Order Info */}
                                                    <div className="flex justify-between items-start border-b pb-3 mb-4" style={{ borderColor: '#e9d5c3' }}>
                                                        <div>
                                                            <div className="flex items-center"><span role="img" aria-label="order" className="text-2xl mr-2">📝</span><div><p className="text-sm text-amber-700">订单号</p><p className="font-mono text-gray-800 text-lg">{order.orderID}</p></div></div>
                                                            <div className="flex items-center mt-2"><span role="img" aria-label="user" className="text-2xl mr-2">👤</span><div><p className="text-sm text-amber-700">买家ID</p><p className="font-mono text-gray-800">{order.buyerID}</p></div></div>
                                                        </div>
                                                        <span className="text-sm font-medium py-1 px-3 rounded-full bg-amber-100 text-amber-700">{order.status}</span>
                                                    </div>

                                                    {/* NEW: Address Section */}
                                                    <div className="my-4 border-t border-dashed pt-4" style={{ borderColor: '#e9d5c3' }}>
                                                        <div className="py-3">
                                                            <p className="font-bold mb-2 flex items-center" style={{ color: '#63461f' }}><span role="img" aria-label="address" className="mr-2">📍</span>配送地址:</p>
                                                            <p className="text-gray-700 pl-8">{`${order.address.region || ''} ${order.address.detail}`}</p>
                                                        </div>
                                                    </div>

                                                    {/* Order Items */}
                                                    <div className="mb-4 border-t border-dashed pt-4" style={{ borderColor: '#e9d5c3' }}>
                                                        <p className="text-sm font-bold text-amber-700 mb-2 flex items-center"><span role="img" aria-label="cake" className="mr-2">🍰</span> 商品详情:</p>
                                                        {order.items.map((item: OrderItem) => (
                                                            <div key={item.productID} className="flex justify-between items-center py-2 border-b last:border-b-0" style={{ borderColor: '#e9d5c3' }}>
                                                                <span className="text-gray-700 flex-1">{item.name}</span>
                                                                <span className="text-gray-500 text-sm mx-4">x {item.number}</span>
                                                                <span className="font-semibold text-gray-800 w-20 text-right">¥ {item.price.toFixed(2)}</span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* After-Sales Section */}
                                                    {/* After-Sales Section */}
                                                    {afterSalesList && afterSalesList.length > 0 && (
                                                        <div className="border-t pt-4 mt-4" style={{ borderColor: '#e9d5c3' }}>
                                                            <p className="text-sm font-bold text-amber-700 mb-2 flex items-center"><span role="img" aria-label="support" className="mr-2">🔄</span> 售后信息:</p>
                                                            {afterSalesList.map(item => (
                                                                <div key={item.aftersalesID} className="text-sm bg-amber-50 p-3 rounded-lg">
                                                                    <p><strong className="text-gray-600">售后状态:</strong> <span className={`font-semibold ${
                                                                        item.status === AfterSalesStatus.Pending ? 'text-blue-600' :
                                                                            item.status === AfterSalesStatus.Rejected ? 'text-red-600' : 'text-green-600'
                                                                    }`}>{item.status}</span></p>
                                                                    <p className="mt-1"><strong className="text-gray-600">买家反馈:</strong> {item.buyerFeedback}</p>
                                                                    <p className="mt-1"><strong className="text-gray-600">商家反馈:</strong> {item.sellerFeedback || '暂无反馈'}</p>

                                                                    {item.status === AfterSalesStatus.Pending && (
                                                                        <div className="mt-3 pt-3 border-t flex space-x-3" style={{ borderColor: '#e9d5c3' }}>
                                                                            <button onClick={() => handleOpenAfterSalesModal(order, 'complete')} className="px-3 py-1 text-sm text-white rounded-full" style={{ backgroundColor: '#dbb563' }}>处理售后</button>
                                                                            <button onClick={() => handleOpenAfterSalesModal(order, 'reject')} className="px-3 py-1 text-sm text-white bg-red-600 rounded-full hover:bg-red-700 transition">驳回售后</button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>

                                                    )}

                                                    {/* Order Totals & Main Action Buttons */}
                                                    <div className="border-t pt-4 mt-4 flex justify-between items-center" style={{ borderColor: '#e9d5c3' }}>
                                                        <div className="text-right">
                                                            <div className="text-sm text-gray-600 mb-1"><span>配送费: </span><span>¥ {order.deliveryFee.toFixed(2)}</span></div>
                                                            <div className="text-xl font-bold text-amber-700"><span>总计: </span><span>¥ {order.totalPrice.toFixed(2)}</span></div>
                                                        </div>
                                                        <div>
                                                            {order.status === OrderStatus.Paid && (
                                                                hasSufficientInventory(order) ? (
                                                                    <button onClick={() => handleConfirmOrder(order.orderID)} className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300" style={{ backgroundColor: '#a3754e' }}>确认订单</button>
                                                                ) : (
                                                                    <span className="px-4 py-2 rounded-full bg-red-100 text-red-700">库存不足</span>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center p-8 bg-amber-50 rounded-lg">
                                        <p className="text-amber-700">暂无相关订单</p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="mt-4 p-6 text-center text-gray-500 text-sm border-t" style={{ borderColor: '#e9d5c3' }}>
                                <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                <AfterSalesActionModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onSubmit={handleAfterSalesSubmit}
                    feedback={sellerFeedback}
                    setFeedback={setSellerFeedback}
                    buyerAmount={buyerAmount}
                    setBuyerAmount={setBuyerAmount}
                    riderAmount={riderAmount}
                    setRiderAmount={setRiderAmount}
                    title={actionType === 'complete' ? '处理售后' : '驳回售后'}
                    loading={modalLoading}
                    actionType={actionType}
                />

                <CustomModal
                    isOpen={modalState.isOpen}
                    title={modalState.title}
                    content={<p>{modalState.content}</p>}
                    onClose={closeModal}
                    onConfirm={modalState.onConfirm}
                />
            </ScrollingBackground>
        </ClickAnimation>
    );
}