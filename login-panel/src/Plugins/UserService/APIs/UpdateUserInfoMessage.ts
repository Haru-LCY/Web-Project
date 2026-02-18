/**
 * UpdateUserInfoMessage
 * desc: 用户传入userToken和新信息更新部分字段
 * @param userToken: String (用户身份令牌，用于验证和解析userID)
 * @param newUsername: String (新的用户名，如果需要更新)
 * @param newPhoneNumber: String (新的手机号，如果需要更新)
 * @return result: String (返回操作结果状态，更新成功或失败提示)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { UserRole } from 'Plugins/UserService/Objects/UserRole';
import {IP} from "../../../config";


export class UpdateUserInfoMessage extends TongWenMessage {
    constructor(
        public userToken: string,
        public newUsername: string,
        public newPhoneNumber: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

