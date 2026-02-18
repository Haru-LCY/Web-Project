/**
 * UpdateCakeAvatar
 * desc: 用户传入userToken返回一个预签名链接
 * @param userToken: String (用户身份令牌，用于验证和解析userID)
 * @return result: String (返回操作结果状态，更新成功或失败提示)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { UserRole } from 'Plugins/UserService/Objects/UserRole';
import {IP} from "../../../config";


export class UpdateCakeAvatar extends TongWenMessage {
    constructor(
        public userToken: string,
        public productID: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

