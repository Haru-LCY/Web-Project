import React, { useState, useEffect, useCallback } from 'react';
import { getUserToken } from "Globals/GlobalStore";
import { GetOrdersListMessage } from 'Plugins/OrderService/APIs/GetOrdersListMessage';
import { UpdateOrderInfoMessage } from 'Plugins/OrderService/APIs/UpdateOrderInfoMessage';
import { PaymentMessage } from 'Plugins/WalletService/APIs/PaymentMessage';
import { RefundMessage } from "Plugins/WalletService/APIs/RefundMessage";
import { AfterSalesMessage } from "Plugins/OrderService/APIs/AfterSalesMessage";
import { GetAfterSalesMessage } from "Plugins/OrderService/APIs/GetAfterSalesMessage";
import { Order } from 'Plugins/OrderService/Objects/Order';
import { OrderStatus, orderStatusList } from 'Plugins/OrderService/Objects/OrderStatus';
import { AfterSalesResponse } from "Plugins/OrderService/Objects/AfterSalesResponse";
import { Address } from "Plugins/UserService/Objects/Address";
import { GetContactAddressesMessage } from "Plugins/UserService/APIs/GetContactAddressesMessage";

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

export const useOrderListHandlers = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [afterSalesData, setAfterSalesData] = useState<Map<string, AfterSalesResponse[]>>(new Map());
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeStatus, setActiveStatus] = useState<OrderStatus | '全部'>('全部');
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const userToken = getUserToken();
    const statusTabs: (OrderStatus | '全部')[] = ['全部', ...orderStatusList];
    const [availableAddresses, setAvailableAddresses] = useState<Address[]>([]);
    const [isAddressLoading, setIsAddressLoading] = useState<boolean>(false);
    const [addressError, setAddressError] = useState<string | null>(null);
    const [isSubmittingUpdate, setIsSubmittingUpdate] = useState<boolean>(false);
    const [modal, setModal] = useState<ModalState>({ open: false, content: '' });
    const [afterSalesOrderId, setAfterSalesOrderId] = useState<string | null>(null);
    const [afterSalesFeedback, setAfterSalesFeedback] = useState<string>('');
    const [submittingAfterSales, setSubmittingAfterSales] = useState<boolean>(false);

    const showAlert = (content: string, title = '提示') => {
        setModal({
            open: true,
            title,
            content,
            onConfirm: () => setModal(m => ({ ...m, open: false })),
            showCancel: false
        });
    };
    const showConfirm = (content: string, onConfirm: () => void, title = '确认操作') => {
        setModal({
            open: true,
            title,
            content,
            onConfirm: () => {
                onConfirm();
                setModal(m => ({...m, open: false}));
            },
            showCancel: true
        });
    };

    const fetchOrdersAndAfterSales = useCallback(() => {
        if (!userToken) {
            setError("请先登录！");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        const statuses = activeStatus === '全部' ? undefined : [activeStatus];
        new GetOrdersListMessage(userToken, statuses).send(
            (response: string) => {
                let instantiatedOrders: Order[];
                try {
                    const rawData = JSON.parse(response);
                    console.log(rawData)
                    instantiatedOrders = rawData
                    setOrders(instantiatedOrders);
                } catch (e) {
                    setOrders([]);
                    if (response && response.trim() !== "" && !response.trim().startsWith("[")) {
                        setError(`获取订单失败: ${response}`);
                    } else if (e instanceof Error) {
                        setError('解析订单数据时出错: ' + e.message);
                    } else {
                        setError('解析订单数据时发生未知错误');
                    }
                    setLoading(false);
                    return;
                }
                if (instantiatedOrders.length === 0) {
                    setAfterSalesData(new Map());
                    setLoading(false);
                    return;
                }
                const afterSalesPromises = instantiatedOrders.map(order =>
                    new Promise<{ orderID: string; data: AfterSalesResponse[] }>((resolve) => {
                        new GetAfterSalesMessage(userToken, order.orderID).send(
                            (resStr: string) => {
                                try {
                                    const parsedData = JSON.parse(resStr);
                                    const instantiatedData = parsedData.map((d: any) => new AfterSalesResponse(d.aftersales_id, d.order_id, d.buyer_id, d.buyer_feedback, d.seller_feedback, d.status));
                                    resolve({ orderID: order.orderID, data: instantiatedData });
                                } catch {
                                    resolve({ orderID: order.orderID, data: [] });
                                }
                            },
                            () => resolve({ orderID: order.orderID, data: [] })
                        );
                    })
                );
                Promise.all(afterSalesPromises).then(results => {
                    const newMap = new Map<string, AfterSalesResponse[]>();
                    results.forEach(result => {
                        if (result.data.length > 0) {
                            newMap.set(result.orderID, result.data);
                        }
                    });
                    setAfterSalesData(newMap);
                }).finally(() => {
                    setLoading(false);
                });
            },
            (err: any) => {
                setError(err.message || '获取订单列表失败');
                setLoading(false);
            }
        );
    }, [userToken, activeStatus]);

    useEffect(() => {
        fetchOrdersAndAfterSales();
    }, [activeStatus, fetchOrdersAndAfterSales]);

    const handleStatusChange = (status: OrderStatus | '全部') => {
        setActiveStatus(status);
    };

    const handlePay = useCallback((orderID: string, amount: number) => {
        if (!userToken) {
            showAlert("登录状态已过期，请重新登录。");
            return;
        }
        new PaymentMessage(userToken, orderID, amount).send(
            () => {
                new UpdateOrderInfoMessage(userToken, orderID, undefined, undefined, '已支付' as OrderStatus).send(
                    () => {
                        showAlert("支付成功！订单状态已更新。");
                        fetchOrdersAndAfterSales();
                    },
                    (statusUpdateErr: any) => {
                        showAlert(`支付成功，但更新订单状态失败: ${statusUpdateErr.message || '请联系客服'}`);
                        fetchOrdersAndAfterSales();
                    }
                );
            },
            (err: any) => {
                showAlert(`支付失败: ${err.message || '请稍后重试'}`);
            }
        );
    }, [userToken, fetchOrdersAndAfterSales]);


    const handleCancelOrder = useCallback((orderID: string) => {
        if (!userToken) return;
        const order = orders.find(o => o.orderID === orderID);
        if (!order) return;
        showConfirm("您确定要取消此订单吗？" + (order.status !== '待支付' ? " 系统将为您自动退款。" : ""), () => {
            const proceedToCancel = () => {
                new UpdateOrderInfoMessage(userToken, orderID, undefined, undefined, '已完成' as OrderStatus).send(
                    () => {
                        showAlert("订单已成功取消！");
                        fetchOrdersAndAfterSales();
                    },
                    (err: any) => showAlert(`订单取消失败: ${err.message || '请稍后重试'}`)
                );
            };
            if (order.status === '待支付') proceedToCancel();
            else {
                new RefundMessage(userToken, orderID, order.totalPrice).send(
                    proceedToCancel,
                    (refundErr: any) => showAlert(`取消订单失败，退款未成功: ${refundErr.message || '请稍后重试'}`)
                );
            }
        });
    }, [userToken, fetchOrdersAndAfterSales, orders]);

    const handleConfirmReceipt = useCallback((orderID: string) => {
        if (!userToken) return;
        showConfirm("请确认您已收到商品。此操作将完成订单。", () => {
            new UpdateOrderInfoMessage(userToken, orderID, undefined, undefined, '已完成' as OrderStatus).send(
                () => {
                    showAlert("确认收货成功！感谢您的购买。");
                    fetchOrdersAndAfterSales();
                },
                (err: any) => showAlert(`确认收货失败: ${err.message || '请稍后重试'}`)
            );
        });
    }, [userToken, fetchOrdersAndAfterSales]);

    const handleSubmitAfterSales = useCallback(() => {
        if (!userToken || !afterSalesFeedback.trim() || !afterSalesOrderId) return;
        setSubmittingAfterSales(true);
        new AfterSalesMessage(userToken, afterSalesOrderId, afterSalesFeedback).send(
            () => {
                setAfterSalesOrderId(null); // 关闭模态框
                showAlert("售后申请提交成功！", "操作成功");
                fetchOrdersAndAfterSales();
                setSubmittingAfterSales(false);
            },
            (err: any) => {
                showAlert(`申请失败: ${err.message || '未知错误'}`);
                setSubmittingAfterSales(false);
            }
        );
    }, [userToken, afterSalesFeedback, afterSalesOrderId, fetchOrdersAndAfterSales]);

    const openAfterSalesModal = (orderID: string) => {
        setAfterSalesFeedback(''); // 重置输入框
        setAfterSalesOrderId(orderID); // 设置ID以打开模态框
    };

    const openAddressModal = (orderID: string) => {
        setSelectedOrderId(orderID);
        setIsModalOpen(true);
        if (!userToken) return;
        setIsAddressLoading(true);
        setAddressError(null);
        new GetContactAddressesMessage(userToken).send(
            (response: string) => {
                const addresses = JSON.parse(response).map((addr: any) => new Address(addr.addressID, addr.detail, addr.region));
                setAvailableAddresses(addresses);
                setIsAddressLoading(false);
            },
            (err: any) => {
                setAddressError(err.message || "获取地址列表失败");
                setIsAddressLoading(false);
            }
        );
    };

    const closeAddressModal = () => setIsModalOpen(false);

    const handleAddressUpdate = (newAddress: Address) => {
        if (!userToken || !selectedOrderId) return;
        setIsSubmittingUpdate(true);
        new UpdateOrderInfoMessage(userToken, selectedOrderId, newAddress).send(
            () => {
                showAlert("地址修改成功！");
                setIsSubmittingUpdate(false);
                closeAddressModal();
                fetchOrdersAndAfterSales();
            },
            (err: any) => {
                showAlert(`地址修改失败: ${err.message || '未知错误'}`);
                setIsSubmittingUpdate(false);
            }
        );
    };

    return {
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
        setAfterSalesOrderId,
        showAlert,
        showConfirm,
        fetchOrdersAndAfterSales,
        handleStatusChange,
        handlePay,
        handleCancelOrder,
        handleConfirmReceipt,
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
    };
};