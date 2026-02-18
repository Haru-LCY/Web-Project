import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ScrollingBackground from '../../components/ScrollingBackground';
import CustomModal from '../../components/CustomModal';
import ClickAnimation from "../../components/ClickAnimation";
import { useRiderMainHandlers } from './RiderMainPageHandler';


import { Order } from 'Plugins/OrderService/Objects/Order';
import { OrderItem } from 'Plugins/OrderService/Objects/OrderItem';
import { OrderStatus } from 'Plugins/OrderService/Objects/OrderStatus';

import { RiderWalletPagePath } from "Pages/Wallet/RiderWalletPage";

export const RiderMainPagePath = "/rider";

export default function RiderOrderPage() {
    const {
        orders,
        afterSalesData,
        loading,
        error,
        activeStatus,
        modalState,
        riderStatusTabs,
        handleStatusChange,
        handleAcceptOrder,
        handleConfirmDelivery,
        closeModal,
        filteredOrders,
    } = useRiderMainHandlers();

    const navigate = useNavigate();


    const renderOrderCard = (order: Order) => {
        const afterSalesList = afterSalesData.get(order.orderID);

        return (
            <motion.div
                key={order.orderID}
                className="rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] mb-4"
                style={{ backgroundColor: '#fff3e3' }}
                variants={{
                    hidden: { y: 20, opacity: 0 },
                    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
                }}
            >
                <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-start">
                            <span className="text-3xl mr-4" role="img" aria-label="order">🛵</span>
                            <div>
                                <div className="font-medium text-gray-800 text-lg">订单号: {order.orderID}</div>
                                <div className="text-sm text-amber-700 mt-1 bg-amber-100 px-2 py-1 rounded-full inline-block">
                                    {order.status}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="my-4 border-t border-dashed" style={{ borderColor: '#e9d5c3' }}>
                        <div className="py-3">
                            <p className="font-bold mb-2" style={{ color: '#63461f' }}>配送地址:</p>
                            <p className="text-gray-700">{`${order.address.region || ''} ${order.address.detail}`}</p>
                        </div>
                    </div>

                    {afterSalesList && afterSalesList.length > 0 && (
                        <div className="border-t pt-4 my-4" style={{ borderColor: '#e9d5c3' }}>
                            <p className="text-sm font-bold text-amber-700 mb-2 flex items-center">
                                <span role="img" aria-label="support" className="mr-2">📢</span>
                                售后信息:
                            </p>
                            {afterSalesList.map(item => (
                                <div key={item.aftersalesID} className="text-sm bg-amber-50 p-3 rounded-lg border border-amber-200 space-y-1">
                                    <p>
                                        <strong className="text-gray-600">售后状态:</strong>
                                        <span className={`font-semibold ${item.status === '售后已完成' ? 'text-green-600' : 'text-red-600'}`}>
                                            {' '}{item.status}
                                        </span>
                                    </p>
                                    <p><strong className="text-gray-600">买家反馈:</strong> {item.buyerFeedback}</p>
                                    <p><strong className="text-gray-600">商家反馈:</strong> {item.sellerFeedback || '暂无反馈'}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="my-4 border-t border-dashed" style={{ borderColor: '#e9d5c3' }}>
                        <p className="font-bold mt-2 mb-2" style={{ color: '#63461f' }}>商品详情:</p>
                        {order.items.map((item: OrderItem) => (
                            <div key={item.productID} className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#e9d5c3' }}>
                                <span className="text-gray-700 flex-1">{item.name}</span>
                                <span className="text-gray-500 text-sm mx-4">x {item.number}</span>
                                <span className="font-semibold text-gray-800 w-20 text-right">¥ {item.price.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="text-right flex-grow mb-2">
                        <div className="text-xl font-bold mb-2" style={{ color: '#a3754e' }}>
                            <span>总计: </span>
                            <span>¥ {order.totalPrice.toFixed(2)}</span>
                        </div>
                        <div className="text-sm text-gray-600 text-right">
                            <span>配送费: </span>
                            <span>¥ {order.deliveryFee.toFixed(2)}</span>
                        </div>
                    </div>
                    <div className="flex justify-end mt-2">
                        {order.status === OrderStatus.PendingDelivery && (
                            <button
                                onClick={() => handleAcceptOrder(order.orderID)}
                                className="px-3 py-1 text-white rounded-md transition-colors duration-200 hover:opacity-90"
                                style={{ backgroundColor: '#8f6c4c' }}
                            >
                                接单
                            </button>
                        )}
                        {order.status === OrderStatus.Delivering && (
                            <button
                                onClick={() => handleConfirmDelivery(order)}
                                className="px-3 py-1 text-white rounded-md transition-colors duration-200 hover:opacity-90"
                                style={{ backgroundColor: '#dbb563' }}
                            >
                                确认送达
                            </button>
                        )}
                        {(order.status === OrderStatus.Delivered || order.status === OrderStatus.Completed) && (
                            <span className="px-3 py-1 text-gray-600 rounded-md bg-gray-200">
                                操作完成
                            </span>
                        )}
                    </div>
                </div>
            </motion.div>
        );
    }


    return (
        <ClickAnimation>
            <ScrollingBackground>
                <motion.div className="w-full">
                    <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="rider" className="mr-3 text-3xl">🛵</span>
                                骑手配送中心
                            </h2>
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300"
                                    style={{ borderColor: '#a3754e', color: '#a3754e' }}
                                >
                                    返回上一页
                                </button>
                                <button
                                    onClick={() => navigate(RiderWalletPagePath)}
                                    className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300"
                                    style={{ borderColor: '#a3754e', color: '#a3754e' }}
                                >
                                    钱包
                                </button>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="flex space-x-2 overflow-x-auto mb-6 pb-2">
                                {riderStatusTabs.map(status => (
                                    <button
                                        key={status}
                                        onClick={() => handleStatusChange(status)}
                                        className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 focus:outline-none whitespace-nowrap ${
                                            activeStatus === status
                                                ? 'text-white'
                                                : 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                                        }`}
                                        style={{
                                            backgroundColor: activeStatus === status ? '#a3754e' : 'transparent',
                                            borderColor: '#a3754e',
                                            border: activeStatus === status ? 'none' : '1px solid'
                                        }}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                            {loading ? (
                                <div className="text-center p-10">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div>
                                    <p className="text-gray-500">正在加载订单信息...</p>
                                </div>
                            ) : error ? (
                                <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                                    <p className="text-xl">⚠️ {error}</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredOrders.length === 0 ? (
                                        <div className="text-center p-8 bg-amber-50 rounded-lg">
                                            <p className="text-amber-700">暂无相关订单</p>
                                        </div>
                                    ) : (
                                        filteredOrders.map(renderOrderCard)
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="mt-4 p-6 text-center text-gray-500 text-sm border-t" style={{ borderColor: '#e9d5c3' }}>
                            <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                        </div>
                    </div>
                </motion.div>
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