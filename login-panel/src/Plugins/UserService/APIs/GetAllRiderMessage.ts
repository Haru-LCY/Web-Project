/**
 * GetAllRiderMessage
 * desc: 查询所有骑手信息
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class GetAllRiderMessage extends TongWenMessage {
    constructor(
        public  userToken: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

