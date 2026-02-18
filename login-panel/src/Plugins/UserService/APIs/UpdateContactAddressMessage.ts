/**
 * UpdateContactAddressMessage
 * desc: 更新地址信息，用于处理买家修改地址的需求
 * @param userToken: String (用于验证用户身份的令牌)
 * @param addressID: String (需要更新的地址记录的ID)
 * @param newDetail: String (新地址详情)
 * @param newRegion: AddressRegion:1083 (新地址区域)
 * @return result: String (操作的结果状态信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';
import {IP} from "../../../config";


export class UpdateContactAddressMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  addressID: string,
        public  newDetail: string | null,
        public  newRegion: AddressRegion | null
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

