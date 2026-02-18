/**
 * GetCakeInfoMessage
 * desc: 查询特定蛋糕或筛选一类蛋糕的详细信息
 * @param adminToken: String (管理员令牌，用于身份验证)
 * @param productID: String (指定的蛋糕ID，用于过滤特定蛋糕)
 * @param category: CakeCategory (蛋糕分类，用于筛选蛋糕类别)
 * @return cakes: CakeList:1029 (返回的蛋糕列表，包含符合条件的蛋糕信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";


export class UserGetCakeMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}

