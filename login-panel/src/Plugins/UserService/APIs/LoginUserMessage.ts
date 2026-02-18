/**
 * LoginUserMessage
 * desc: 用户通过用户名及密码登录，用于处理用户登录的需求
 * @param username: String (用户名，用于标识用户账户。)
 * @param password: String (用户密码，用于验证账号身份的密钥。)
 * @return loginResponse: LoginResponse:1056 (登录结果数据，包含登录状态和用户信息。)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class LoginUserMessage extends TongWenMessage {
    constructor(
        public  username: string,
        public  password: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

