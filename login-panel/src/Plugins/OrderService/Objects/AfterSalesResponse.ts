import { Serializable } from 'Plugins/CommonUtils/Send/Serializable';
import {AfterSalesStatus} from "Plugins/OrderService/Objects/AfterSalesStatus";

export class AfterSalesResponse extends Serializable {
    // Class properties
    aftersalesID: string;
    orderID: string;
    buyerID: string;
    buyerFeedback: string;
    sellerFeedback: string;
    status: AfterSalesStatus;

    constructor(
        aftersalesID: string,
        orderID: string,
        buyerID: string,
        buyerFeedback: string,
        sellerFeedback: string,
        status: AfterSalesStatus
    ) {
        super();
        // Assign properties in the constructor
        this.aftersalesID = aftersalesID;
        this.orderID = orderID;
        this.buyerID = buyerID;
        this.buyerFeedback = buyerFeedback;
        this.sellerFeedback = sellerFeedback;
        this.status = status;
    }

    //process class code 预留标志位，不要删除
}