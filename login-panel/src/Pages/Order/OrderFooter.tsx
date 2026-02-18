import React from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type OrderFooterProps = {
    order: {
        orderID: string;
        deliveryFee: number;
        totalPrice: number;
        status: string;
    };
    canModifyAddress: boolean;
    canCancelOrder: boolean;
    canConfirmReceipt: boolean;
    canRequestAfterSales: boolean;
    afterSalesList: any;
    openAddressModal: (orderId: string) => void;
    handleCancelOrder: (orderId: string) => void;
    handlePay: (orderId: string, amount: number) => void;
    handleConfirmReceipt: (orderId: string) => void;
    openAfterSalesModal: (orderId: string) => void;
}

const OrderFooter: React.FC<OrderFooterProps> = ({
                                                     order,
                                                     canModifyAddress,
                                                     canCancelOrder,
                                                     canConfirmReceipt,
                                                     canRequestAfterSales,
                                                     afterSalesList,
                                                     openAddressModal,
                                                     handleCancelOrder,
                                                     handlePay,
                                                     handleConfirmReceipt,
                                                     openAfterSalesModal,
                                                 }) => {
    return (
        <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col gap-6">
            {/* Totals */}
            <div className="w-full text-right space-y-1">
                <div className="text-sm text-muted-foreground">
                    <span>配送费：</span>
                    <span className="font-medium">¥{order.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="text-2xl font-extrabold text-primary">
                    <span>总计：</span>
                    <span>¥{order.totalPrice.toFixed(2)}</span>
                </div>
            </div>

            <Separator />

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-3">
                {canModifyAddress && (
                    <Button variant="outline" size="sm" onClick={() => openAddressModal(order.orderID)}>
                        修改地址
                    </Button>
                )}
                {canCancelOrder && (
                    <Button variant="destructive" size="sm" onClick={() => handleCancelOrder(order.orderID)}>
                        取消订单
                    </Button>
                )}
                {order.status === "待支付" && (
                    <Button
                        variant="default"
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => handlePay(order.orderID, order.totalPrice)}
                    >                        去支付
                    </Button>
                )}
                {canConfirmReceipt && (
                    <Button
                        variant="default"
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => handleConfirmReceipt(order.orderID)}
                    >                        确认收货
                    </Button>
                )}
                {canRequestAfterSales && !afterSalesList && (
                    <Button variant="secondary" size="sm" onClick={() => openAfterSalesModal(order.orderID)}>
                        申请售后
                    </Button>
                )}
            </div>
        </div>
    );
};

export default OrderFooter;
