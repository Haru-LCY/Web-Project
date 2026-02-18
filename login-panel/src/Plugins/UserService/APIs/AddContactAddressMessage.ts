/**
 * AddContactAddressMessage
 * desc: 新增地址信息，用于处理买家添加地址的需求
 * @param userToken: String (用户身份验证令牌，用于确认用户身份)
 * @param detail: String (地址的详细信息)
 * @param region: AddressRegion:1083 (地址所属的区域)
 * @return result: String (新增地址的操作结果，成功或失败状态)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';
import {IP} from "../../../config";


export class AddContactAddressMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  detail: string,
        public  region: AddressRegion
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

