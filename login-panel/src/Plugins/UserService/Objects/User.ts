/**
 * User
 * desc: 用户信息，包括用户的ID、用户名、密码和角色
 * @param userID: String (用户的唯一标识符)
 * @param username: String (用户名)
 * @param password: String (用户密码)
 * @param role: UserRole:1003 (用户的角色)
 */
import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'

import { UserRole } from 'Plugins/UserService/Objects/UserRole';



export class User extends Serializable {
    constructor(
        public  userID: string,
        public  username: string,
        public  role: UserRole,
        public phone_number: string,
        public avatar_id: string
    ) {
        super()
    }
    withUsername(username: string): User {
        return new User(
            this.userID,
            username,
            this.role,
            this.phone_number,
            this.avatar_id
        );
    }
    withPhoneNumber(phone_number: string): User {
        return new User(
            this.userID,
            this.username,
            this.role,
            phone_number,
            this.avatar_id
        );
    }

    withAvatarID(avatar_id: string): User {
        return new User(
            this.userID,
            this.username,
            this.role,
            this.phone_number,
            avatar_id
        );
    }
    static fromJSON(raw: {
        userID: string;
        username: string;
        role: UserRole;
        phone_number: string;
        avatar_id: string;
    }): User {
        return new User(
            raw.userID,
            raw.username,
            raw.role,
            raw.phone_number,
            raw.avatar_id
        );
    }
}


