/**
 * DeleteCartMessage
 * desc: 删除购物车中的商品
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class DeleteCartMessage extends TongWenMessage {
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

