import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class DeliveryFeePayoutMessage extends TongWenMessage {
    constructor(
        public  riderID: string,
        public  orderID: string,
        public  amount : number,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10013"
    }
}