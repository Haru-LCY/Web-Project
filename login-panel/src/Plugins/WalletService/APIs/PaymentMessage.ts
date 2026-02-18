import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class    PaymentMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  orderID: string,
        public  amount : number,
        //     public  images: string[]
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10013"
    }
}