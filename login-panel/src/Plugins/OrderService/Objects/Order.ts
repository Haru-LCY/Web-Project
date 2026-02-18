import { Serializable } from 'Plugins/CommonUtils/Send/Serializable';
import { OrderStatus } from './OrderStatus';
import { OrderItem } from './OrderItem';
import { Address } from 'Plugins/UserService/Objects/Address';

export class Order extends Serializable {
    // 声明类的属性
    orderID: string;
    buyerID: string;
    items: OrderItem[];
    address: Address;
    deliveryFee: number;
    totalPrice: number;
    status: OrderStatus;
    riderID?: string;

    constructor(
        orderID: string,
        buyerID: string,
        items: OrderItem[],
        address: Address,
        deliveryFee: number,
        totalPrice: number,
        status: OrderStatus,
        riderID?: string
    ) {
        super();
        // 在构造函数中为属性赋值
        this.orderID = orderID;
        this.buyerID = buyerID;
        this.items = items;
        this.address = address;
        this.deliveryFee = deliveryFee;
        this.totalPrice = totalPrice;
        this.status = status;
        this.riderID = riderID;
    }
}
