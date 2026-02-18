/**
 * GetUserInfoMessage
 * desc: 查询用户完整信息
 * @param userToken: String (用户身份的唯一标识符，用于验证身份和解析userID)
 * @return userData: User:1088 (完整的用户信息，包括用户名、密码、角色等数据)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class GetUserInfoMessage extends TongWenMessage {
    constructor(
        public  userToken: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

