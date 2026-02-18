
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';
import {Address} from "Plugins/UserService/Objects/Address";
import {OrderItem} from "Plugins/OrderService/Objects/OrderItem";
import {IP} from "../../../config";

export class GetAfterSalesMessage extends TongWenMessage {

    constructor(
        public userToken: string,
        public orderID: string,
    ) {
        super();
    }
    getAddress(): string {
        return IP + ":10012"
    }
}