/**
 * LogoutUserMessage
 * desc: 用户登出接口，用于清除用户当前会话信息并返回登出结果。
 * @param userToken: String (用户的会话令牌，用于识别当前用户。)
 * @return result: String (操作结果状态提示，标明是否成功登出。)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class LogoutUserMessage extends TongWenMessage {
    constructor(
        public  userToken: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

