import React, { useState, useEffect, useCallback } from 'react';
import { useUserToken } from "Globals/GlobalStore";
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
export const useStoreMainHandlers = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [inventory, setInventory] = useState<Map<string, number>>(new Map());
    const [afterSalesData, setAfterSalesData] = useState<Map<string, AfterSalesResponse[]>>(new Map());
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeStatus, setActiveStatus] = useState<OrderStatus | '全部'>('全部');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [currentOrderForAction, setCurrentOrderForAction] = useState<Order | null>(null);
    const [sellerFeedback, setSellerFeedback] = useState('');
    const [actionType, setActionType] = useState<'complete' | 'reject' | null>(null);
    const [buyerAmount, setBuyerAmount] = useState<number | string>('');
    const [riderAmount, setRiderAmount] = useState<number | string>('');
    const [modalMessage, setModalMessage] = useState<string | null>(null);
    const userToken = useUserToken();
    const statusTabs: (OrderStatus | '全部')[] = ['全部', ...orderStatusList];
    const fetchOrdersAndRelatedData = useCallback(() => {
        if (!userToken) {
            setError("请先以商家身份登录！");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        const fetchOrdersPromise = new Promise<Order[]>((resolve, reject) => {
            const statuses = activeStatus === '全部' ? undefined : [activeStatus];
            new GetOrdersListMessage(userToken, statuses).send(
                (response: string) => {
                    try {
                        const rawData = JSON.parse(response);
                        const instantiatedOrders = rawData.map((orderData: any) => {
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
                        setOrders(instantiatedOrders);
                        resolve(instantiatedOrders);
                    } catch (e) {
                        setOrders([]);
                        if (response && response.trim() !== "" && !response.trim().startsWith("[")) {
                            setError(`获取订单失败: ${response}`);
                        } else {
                            setError('解析订单数据时出错');
                        }
                        reject(new Error('Failed to parse orders'));
                    }
                },
                (err: any) => {
                    setError(err.message || '获取订单列表失败');
                    reject(err);
                }
            );
        });
        const fetchInventoryPromise = new Promise<void>((resolve) => {
            new GetCakeInfoMessage(userToken).send(
                (info: string) => {
                    try {
                        const parsedCakes: Cake[] = JSON.parse(info);
                        const inventoryMap = new Map<string, number>();
                        parsedCakes.forEach(cake => inventoryMap.set(cake.productID, cake.inventory));
                        setInventory(inventoryMap);
                    } catch (e) {
                        console.error("解析库存数据失败:", e);
                    } finally {
                        resolve();
                    }
                },
                (err: any) => {
                    console.error("获取库存失败:", err.message);
                    resolve();
                }
            );
        });
        Promise.all([fetchOrdersPromise, fetchInventoryPromise])
            .then(([fetchedOrders]) => {
                if (!fetchedOrders || fetchedOrders.length === 0) {
                    setAfterSalesData(new Map());
                    return Promise.resolve(null);
                }

                const afterSalesPromises = fetchedOrders.map(order =>
                    new Promise<{ orderID: string; data: AfterSalesResponse[] }>((resolveAfterSales) => {
                        new GetAfterSalesMessage(userToken, order.orderID).send(
                            (resStr: string) => {
                                try {
                                    const parsedData = JSON.parse(resStr);
                                    const instantiatedData = parsedData.map((d: any) =>
                                        new AfterSalesResponse(d.aftersales_id, d.order_id, d.buyer_id, d.buyer_feedback, d.seller_feedback, d.status)
                                    );
                                    resolveAfterSales({ orderID: order.orderID, data: instantiatedData });
                                } catch (e) {
                                    resolveAfterSales({ orderID: order.orderID, data: [] });
                                }
                            },
                            () => resolveAfterSales({ orderID: order.orderID, data: [] })
                        );
                    })
                );

                return Promise.all(afterSalesPromises);
            })
            .then((afterSalesResults: { orderID: string; data: AfterSalesResponse[] }[] | null) => {
                if (afterSalesResults) {
                    const newMap = new Map<string, AfterSalesResponse[]>();
                    afterSalesResults.forEach(result => {
                        if (result.data.length > 0) {
                            newMap.set(result.orderID, result.data);
                        }
                    });
                    setAfterSalesData(newMap);
                }
            })
            .catch(err => console.error("An error occurred during data fetching:", err))
            .finally(() => setLoading(false));
    }, [userToken, activeStatus]);
    useEffect(() => {
        fetchOrdersAndRelatedData();
    }, [activeStatus, fetchOrdersAndRelatedData]);
    const handleStatusChange = (status: OrderStatus | '全部') => {
        setActiveStatus(status);
    };

    const [modalState, setModalState] = useState({isOpen: false, title: '', content: '', onConfirm: undefined as (() => void) | undefined,});

    const closeModal = () => {
        setModalState({ ...modalState, isOpen: false });
    };
    const handleConfirmOrder = useCallback((orderID: string) => {
        if (!userToken) {
            setModalState({
                isOpen: true,
                title: '登录过期',
                content: '登录状态已过期，请重新登录。',
                onConfirm: closeModal,
            });
            return;
        }
        new UpdateOrderInfoMessage(userToken, orderID, undefined, undefined, OrderStatus.PendingDelivery).send(
            () => {
                setModalState({
                    isOpen: true,
                    title: '订单确认成功',
                    content: '订单状态已更新为“等待配送”。',
                    onConfirm: () => {
                        closeModal();
                        fetchOrdersAndRelatedData();
                    },
                });
            },
            (err: any) => {
                const errorMessage = err.message || '未知错误';
                setModalState({
                    isOpen: true,
                    title: '订单确认失败',
                    content: `订单确认失败: ${errorMessage}`,
                    onConfirm: closeModal,
                });
            }
        );
    }, [userToken, fetchOrdersAndRelatedData]);
    const hasSufficientInventory = useCallback((order: Order): boolean => {
        if (inventory.size === 0) return false;
        for (const item of order.items) {
            const stock = inventory.get(item.productID);
            if (stock === undefined || stock < item.number) {
                return false;
            }
        }
        return true;
    }, [inventory]);
    const handleOpenAfterSalesModal = useCallback((order: Order, type: 'complete' | 'reject') => {
        setCurrentOrderForAction(order);
        setActionType(type);
        setIsModalOpen(true);
    }, []);
    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setModalLoading(false);
        setCurrentOrderForAction(null);
        setSellerFeedback('');
        setBuyerAmount('');
        setRiderAmount('');
        setActionType(null);
    }, []);
    const handleAfterSalesSubmit = useCallback(() => {
        if (!userToken || !currentOrderForAction || !actionType) {
            setModalState({
                isOpen: true,
                title: '数据错误',
                content: '数据错误，请刷新页面重试。',
                onConfirm: closeModal,
            });
            return;
        }
        if (!sellerFeedback.trim()) {
            setModalState({
                isOpen: true,
                title: '反馈信息缺失',
                content: '请填写反馈信息！',
                onConfirm: closeModal,
            });
            return;
        }
        const finalBuyerAmount = actionType === 'complete' ? parseFloat(String(buyerAmount)) || 0 : 0;
        const finalRiderAmount = actionType === 'complete' ? parseFloat(String(riderAmount)) || 0 : 0;
        if (finalBuyerAmount < 0 || finalRiderAmount < 0) {
            setModalState({
                isOpen: true,
                title: '金额错误',
                content: '退款/罚款金额不能为负！',
                onConfirm: closeModal,
            });
            return;
        }
        setModalLoading(true);
        const newAfterSalesStatus = actionType === 'complete' ? AfterSalesStatus.Completed : AfterSalesStatus.Rejected;
        const successMessage = actionType === 'complete' ? '售后处理成功，订单已完成！' : '售后驳回成功，订单已完成！';
        const updateAfterSalesPromise = new Promise((resolve, reject) => {
            new UpdateAfterSalesMessage(userToken, currentOrderForAction.orderID, sellerFeedback, newAfterSalesStatus).send(
                (result: string) => resolve(result),
                (err: any) => reject(err)
            );
        });
        const updateOrderStatusPromise = new Promise((resolve, reject) => {
            new UpdateOrderInfoMessage(userToken, currentOrderForAction.orderID, undefined, undefined, OrderStatus.Completed).send(
                (result: string) => resolve(result),
                (err: any) => reject(err)
            );
        });
        const afterSalesMoneyPromise = new Promise((resolve, reject) => {
            new AfterSalesMoneyMessage(
                userToken,
                currentOrderForAction.buyerID,
                currentOrderForAction.orderID,
                currentOrderForAction.riderID,
                finalRiderAmount,
                finalBuyerAmount
            ).send(
                (res: string) => resolve(res),
                (err: any) => reject(err)
            );
        });
        Promise.all([updateAfterSalesPromise, updateOrderStatusPromise, afterSalesMoneyPromise])
            .then(() => {
                setModalState({
                    isOpen: true,
                    title: '操作成功',
                    content: successMessage,
                    onConfirm: () => {
                        closeModal();
                        handleCloseModal();
                        fetchOrdersAndRelatedData();
                    },
                });
            })
            .catch((err) => {
                const errorMessage = err.message || '未知错误';
                setModalState({
                    isOpen: true,
                    title: '操作失败',
                    content: `操作失败: ${errorMessage}`,
                    onConfirm: closeModal,
                });
            })
            .finally(() => {
                setModalLoading(false);
            });
    }, [userToken, currentOrderForAction, actionType, sellerFeedback, buyerAmount, riderAmount, fetchOrdersAndRelatedData, handleCloseModal]);
    return {
        orders, inventory, afterSalesData, loading, error, activeStatus, statusTabs, handleStatusChange, handleConfirmOrder, hasSufficientInventory,
        isModalOpen, modalLoading, currentOrderForAction, sellerFeedback, setSellerFeedback, actionType, buyerAmount, setBuyerAmount, riderAmount,
        setRiderAmount, modalMessage, setModalMessage, openAfterSalesModal: handleOpenAfterSalesModal, closeModal, handleCloseModal, handleAfterSalesSubmit,
        modalState, setModalState
    };
};