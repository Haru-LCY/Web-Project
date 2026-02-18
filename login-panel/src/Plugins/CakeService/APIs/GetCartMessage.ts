/**
 * GetCartMessage
 * 读取用户购物车
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";


export class GetCartMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}

