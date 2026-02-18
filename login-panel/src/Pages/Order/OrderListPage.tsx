import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getUserToken } from "Globals/GlobalStore";
import ScrollingBackground from '../../components/ScrollingBackground';
import CustomModal from '../../components/CustomModal';
import ClickAnimation from "../../components/ClickAnimation";
import { Order } from 'Plugins/OrderService/Objects/Order';
import { OrderItem } from 'Plugins/OrderService/Objects/OrderItem';
import {useOrderListHandlers} from "Pages/Order/OrderListPageHandler";
import AddressSelectionModal from "../../components/AddressSelectionModal";
import { AddressPagePath } from "Pages/AddressPage";
import {WalletPagePath} from "Pages/Wallet/UserWalletPage";
import OrderFooter from "Pages/Order/OrderFooter";

export const OrderListPagePath = "/orders";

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

export default function OrderListPage() {
    const{
        orders,
        afterSalesData,
        loading,
        error,
        activeStatus,
        statusTabs,
        isModalOpen,
        selectedOrderId,
        availableAddresses,
        isAddressLoading,
        addressError,
        isSubmittingUpdate,
        modal,

        showAlert,
        showConfirm,

        fetchOrdersAndAfterSales,

        handleStatusChange,
        handlePay,
        handleCancelOrder,
        handleConfirmReceipt,
        setAfterSalesOrderId,
        openAfterSalesModal,
        afterSalesOrderId,
        afterSalesFeedback,
        setAfterSalesFeedback,
        submittingAfterSales,

        handleSubmitAfterSales,
        setModal,
        openAddressModal,
        closeAddressModal,
        handleAddressUpdate
    }= useOrderListHandlers();
    const navigate = useNavigate();
    const userToken = getUserToken();

    // renderOrderCard 保持不变, 它现在直接调用 openAfterSalesModal(orderID)
    const renderOrderCard = (order: Order) => {
        const canModifyAddress = ['待支付', '已支付', '等待配送'].includes(order.status);
        const canCancelOrder = ['待支付', '已支付', '等待配送'].includes(order.status);
        const canConfirmReceipt = order.status === '已送达';
        const canRequestAfterSales = order.status === '已完成';

        const afterSalesList = afterSalesData.get(order.orderID);

        return (
            <motion.div key={order.orderID} className="rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] mb-4" style={{ backgroundColor: '#fff3e3' }} variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
                <div className="p-5">
                    {/* Order Header */}
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-medium text-gray-800 text-lg">订单号: {order.orderID}</div>
                        <div className="text-sm text-amber-700 mt-1 bg-amber-100 px-2 py-1 rounded-full inline-block">{order.status}</div>
                    </div>

                    {/* Order Items */}
                    <div className="my-4 border-t border-dashed" style={{ borderColor: '#e9d5c3' }}>
                        {order.items.map((item: OrderItem) => (
                            <div key={item.productID} className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#e9d5c3' }}>
                                <span className="text-gray-700 flex-1">{item.name}</span>
                                <span className="text-gray-500 text-sm mx-4">x {item.number}</span>
                                <span className="font-semibold text-gray-800 w-20 text-right">¥ {item.price.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    {/* Address Info */}
                    <div className="my-4 text-sm text-gray-700">
                        <p className="font-bold" style={{ color: '#63461f' }}>配送至:</p>
                        <p>{order.address?.detail ?? '地址信息不完整'}</p>
                    </div>

                    {/* AfterSales Info */}
                    {afterSalesList && afterSalesList.length > 0 && (
                        <div className="border-t pt-4 my-4" style={{ borderColor: '#e9d5c3' }}>
                            <p className="text-sm font-bold text-amber-700 mb-2 flex items-center"><span role="img" aria-label="support" className="mr-2">售后信息:</span></p>
                            {afterSalesList.map(item => (
                                <div key={item.aftersalesID} className="text-sm bg-amber-50 p-3 rounded-lg border border-amber-200 space-y-1">
                                    <p><strong className="text-gray-600">售后状态:</strong> <span className="font-semibold text-red-600">{item.status}</span></p>
                                    <p><strong className="text-gray-600">买家反馈:</strong> {item.buyerFeedback}</p>
                                    <p><strong className="text-gray-600">商家反馈:</strong> {item.sellerFeedback || '暂无反馈'}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <OrderFooter
                        order={order}
                        canModifyAddress={canModifyAddress}
                        canCancelOrder={canCancelOrder}
                        canConfirmReceipt={canConfirmReceipt}
                        canRequestAfterSales={canRequestAfterSales}
                        afterSalesList={afterSalesList}
                        openAddressModal={openAddressModal}
                        handleCancelOrder={handleCancelOrder}
                        handlePay={handlePay}
                        handleConfirmReceipt={handleConfirmReceipt}
                        openAfterSalesModal={openAfterSalesModal}
                    />
                </div>
            </motion.div>
        );
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
    };

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <motion.div className="w-full" variants={containerVariants} initial="hidden" animate="visible">
                    {/* ... Main page layout ... */}
                    <motion.div className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12" variants={itemVariants}>
                        <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                            {/* Header */}
                            <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                                <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                    <span role="img" aria-label="order" className="mr-3 text-3xl">📋</span> 我的订单
                                </h2>
                                <div className="flex space-x-4">
                                    <button onClick={() => navigate(AddressPagePath)} className="px-4 py-2 text-white rounded-full" style={{ backgroundColor: '#a3754e' }}>地址管理</button>
                                    <button onClick={() => navigate(WalletPagePath)} className="px-4 py-2 text-white rounded-full" style={{ backgroundColor: '#a3754e' }}>我的钱包</button>
                                    <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded-full" style={{ borderColor: '#a3754e', color: '#a3754e' }}>返回上一页</button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                {/* Status Tabs */}
                                <div className="flex space-x-2 overflow-x-auto mb-6 pb-2">
                                    {statusTabs.map(status => (
                                        <button key={status} onClick={() => handleStatusChange(status)} className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap ${activeStatus === status ? 'text-white' : 'text-amber-700 bg-amber-50'}`} style={{ backgroundColor: activeStatus === status ? '#a3754e' : 'transparent', borderColor: '#a3754e', border: activeStatus === status ? 'none' : '1px solid' }}>
                                            {status}
                                        </button>
                                    ))}
                                </div>

                                {/* Orders List */}
                                {loading ? (
                                    <div className="text-center p-10"><div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div><p className="text-gray-500">正在加载订单信息...</p></div>
                                ) : error ? (
                                    <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg"><p className="text-xl">⚠️ {error}</p></div>
                                ) : (
                                    <div className="space-y-4">
                                        {orders.length === 0 ? (
                                            <div className="text-center p-8 bg-amber-50 rounded-lg"><p className="text-amber-700">暂无相关订单</p></div>
                                        ) : (
                                            <motion.div variants={containerVariants} initial="hidden" animate="visible">
                                                {orders.map(renderOrderCard)}
                                            </motion.div>
                                        )}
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

                {/* 地址选择模态框 */}
                <AddressSelectionModal isOpen={isModalOpen} onClose={closeAddressModal} onSubmit={handleAddressUpdate} addresses={availableAddresses} isSubmitting={isSubmittingUpdate} error={addressError || (isAddressLoading ? "正在加载地址..." : null)} />

                {/* 用于 showAlert/showConfirm 的通用模态框 */}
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

                {/* 【变更 5】: 以声明式方式渲染售后模态框 */}
                <CustomModal
                    isOpen={!!afterSalesOrderId}
                    title="申请售后服务"
                    onClose={() => setAfterSalesOrderId(null)} // 直接在这里处理关闭
                    onConfirm={handleSubmitAfterSales}
                    showCancel={true}
                    confirmText="提交申请"
                    isSubmitting={submittingAfterSales}
                    content={
                        // 内容直接在这里定义，可以访问最新的 state
                        <div>
                            <p className="text-sm text-gray-600 mb-2">请详细描述您遇到的问题或您的退换货理由，以便我们更好地为您服务。</p>
                            <textarea
                                className="w-full h-24 p-2 border rounded-md"
                                placeholder="请输入反馈信息..."
                                value={afterSalesFeedback}
                                onChange={(e) => setAfterSalesFeedback(e.target.value)}
                            />
                        </div>
                    }
                />
            </ScrollingBackground>
        </ClickAnimation>
    );
}