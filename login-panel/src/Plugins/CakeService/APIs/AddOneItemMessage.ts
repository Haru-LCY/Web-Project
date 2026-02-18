/**
 * AddOneItemMessage
 * desc: 购物车指定商品+1
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class AddOneItemMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  productID: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}

