/**
 * DeleteContactAddressMessage
 * desc: 删除地址信息
 * @param userToken: String (用户身份令牌，用于验证用户身份并解析出userID。)
 * @param addressID: String (地址的唯一标识符，用于定位要删除的地址记录。)
 * @return result: String (操作结果信息，表明删除操作是否成功。)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class DeleteContactAddressMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  addressID: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

