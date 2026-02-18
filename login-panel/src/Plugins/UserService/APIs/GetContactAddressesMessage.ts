/**
 * GetContactAddressesMessage
 * desc: 获取用户所有地址
 * @param userToken: String (用户认证令牌，用于校验用户身份)
 * @return addresses: Address:1031 (与用户关联的所有地址记录，包括详细地址与分区信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class GetContactAddressesMessage extends TongWenMessage {
    constructor(
        public  userToken: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

