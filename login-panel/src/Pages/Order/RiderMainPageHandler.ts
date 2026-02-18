import { useState, useEffect, useCallback } from 'react';
import { useUserToken} from "Globals/GlobalStore";
import { GetOrdersListMessage } from 'Plugins/OrderService/APIs/GetOrdersListMessage';
import { UpdateOrderInfoMessage } from 'Plugins/OrderService/APIs/UpdateOrderInfoMessage';
import { GetAfterSalesMessage } from "Plugins/OrderService/APIs/GetAfterSalesMessage";
import { DeliveryFeePayoutMessage } from "Plugins/WalletService/APIs/DeliveryFeePayoutMessage";
import { Order } from 'Plugins/OrderService/Objects/Order';
import { OrderItem } from 'Plugins/OrderService/Objects/OrderItem';
import { OrderStatus } from 'Plugins/OrderService/Objects/OrderStatus';
import { AfterSalesResponse } from "Plugins/OrderService/Objects/AfterSalesResponse";

export const useRiderMainHandlers = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [afterSalesData, setAfterSalesData] = useState<Map<string, AfterSalesResponse[]>>(new Map());
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeStatus, setActiveStatus] = useState<OrderStatus | '全部' | '售后中'>('全部');
    const [modalState, setModalState] = useState({
        isOpen: false,
        title: '',
        content: '',
        onConfirm: undefined as (() => void) | undefined,
    });

    const userToken = useUserToken();

    const riderStatusTabs: (OrderStatus | '全部' | '售后中')[] = [
        '全部',
        OrderStatus.PendingDelivery,
        OrderStatus.Delivering,
        OrderStatus.Delivered,
        OrderStatus.Completed,
        '售后中'
    ];

    const fetchData = useCallback(() => {
        if (!userToken) {
            setError("请先以骑手身份登录！");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        let statusesToFetch: OrderStatus[];
        if (activeStatus === '全部') {
            statusesToFetch = [OrderStatus.PendingDelivery, OrderStatus.Delivering, OrderStatus.Delivered, OrderStatus.Completed];
        } else if (activeStatus === '售后中') {
            statusesToFetch = [OrderStatus.Completed];
        } else {
            statusesToFetch = [activeStatus];
        }

        new GetOrdersListMessage(userToken, statusesToFetch).send(
            (response: string) => {
                let instantiatedOrders: Order[];
                try {
                    const rawData = JSON.parse(response);
                    instantiatedOrders = rawData.map((orderData: any) => {
                        return new Order(
                            orderData.orderID,
                            orderData.buyerID,
                            orderData.items,
                            orderData.address,
                            parseFloat(orderData.deliveryFee),
                            parseFloat(orderData.totalPrice),
                            orderData.status,
                            orderData.riderID || undefined
                        );
                    });
                } catch (e) {
                    setOrders([]);
                    setError('解析订单数据时出错');
                    setLoading(false);
                    return;
                }

                setOrders(instantiatedOrders);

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
            () => {
                setError('获取订单列表失败');
                setLoading(false);
            }
        );
    }, [userToken, activeStatus]);

    useEffect(() => {
        fetchData();
    }, [activeStatus, fetchData]);

    const handleStatusChange = (status: OrderStatus | '全部' | '售后中') => {
        setActiveStatus(status);
    };

    const closeModal = () => {
        setModalState({ ...modalState, isOpen: false });
    };

    const handleAcceptOrder = useCallback((orderID: string) => {
        if (!userToken) {
            setModalState({
                isOpen: true,
                title: '登录过期',
                content: '登录状态已过期，请重新登录。',
                onConfirm: closeModal,
            });
            return;
        }

        new UpdateOrderInfoMessage(userToken, orderID, undefined, undefined, OrderStatus.Delivering).send(
            () => {
                setModalState({
                    isOpen: true,
                    title: '接单成功',
                    content: '订单状态已更新为“配送中”。',
                    onConfirm: () => {
                        closeModal();
                        fetchData();
                    },
                });
            },
            (err: any) => {
                setModalState({
                    isOpen: true,
                    title: '接单失败',
                    content: `接单失败: ${err.message || '未知错误'}`,
                    onConfirm: closeModal,
                });
            }
        );
    }, [userToken, fetchData]);

    const handleConfirmDelivery = useCallback((order: Order) => {
        if (!userToken) {
            setModalState({
                isOpen: true,
                title: '登录过期',
                content: '登录状态已过期，请重新登录。',
                onConfirm: closeModal,
            });
            return;
        }

        new UpdateOrderInfoMessage(userToken, order.orderID, undefined, undefined, OrderStatus.Delivered).send(
            () => {
                new DeliveryFeePayoutMessage(order.riderID, order.orderID, order.deliveryFee).send(
                    () => {
                        setModalState({
                            isOpen: true,
                            title: '送达成功',
                            content: `送达确认成功，配送费 ¥${order.deliveryFee.toFixed(2)} 已到账！`,
                            onConfirm: () => {
                                closeModal();
                                fetchData();
                            },
                        });
                    },
                    (payoutErr: any) => {
                        setModalState({
                            isOpen: true,
                            title: '支付失败',
                            content: `订单已确认送达，但配送费支付失败: ${payoutErr.message || '未知错误'}。请联系客服处理。`,
                            onConfirm: () => {
                                closeModal();
                                fetchData();
                            },
                        });
                    }
                );
            },
            (updateErr: any) => {
                setModalState({
                    isOpen: true,
                    title: '确认失败',
                    content: `确认送达失败: ${updateErr.message || '未知错误'}`,
                    onConfirm: closeModal,
                });
            }
        );
    }, [userToken, fetchData]);

    const filteredOrders = activeStatus === '售后中'
        ? orders.filter(order => afterSalesData.has(order.orderID))
        : orders;

    return {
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
    };
};