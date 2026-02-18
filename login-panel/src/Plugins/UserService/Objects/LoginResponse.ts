/**
 * LoginResponse
 * desc: 登录响应结果，包含状态和用户信息
 * @param status: String (登录操作的状态信息)
 * @param userInfo: User:1088 (登录后返回的用户信息)
 */
import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'

import { User } from 'Plugins/UserService/Objects/User';


export class LoginResponse extends Serializable {
    constructor(
        public status: string,
        public userInfo: User|null,
        public token: string|null
    ) {
        super()
    }
}


