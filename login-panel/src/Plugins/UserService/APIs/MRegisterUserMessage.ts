/**
 * MRegisterUserMessage
 * desc: 用户通过自定义用户名和密码注册
 * @param username: String (用户的用户名，用来注册账户)
 * @param password: String (用户的密码，用来注册账户)
 * @return userID: String (用户的唯一标识，表示注册成功后创建的用户ID)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {UserRole} from "Plugins/UserService/Objects/UserRole";
import {IP} from "../../../config";



export class MRegisterUserMessage extends TongWenMessage {
    constructor(
        public token: string,
        public role: UserRole,
        public phoneNumber: string,
        public  username: string,
        public  password: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10011"
    }
}

