import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';
import {Address} from "Plugins/UserService/Objects/Address";
import {OrderItem} from "Plugins/OrderService/Objects/OrderItem";
import {IP} from "../../../config";

export class AfterSalesMoneyMessage extends TongWenMessage {

    constructor(
        public userToken: string,
        public buyerID: string,
        public orderID: string,
        public riderID: string,
        public rider_amount: number,
        public buyer_amount: number,
    ) {
        super();
    }
    getAddress(): string {
        return IP + ":10013"
    }
}