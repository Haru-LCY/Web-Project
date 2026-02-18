/**
 * DeleteCakeMessage
 * desc: 删除蛋糕商品记录。
 * @param adminToken: String (用于验证管理员权限的token。)
 * @param productID: String (需要删除的蛋糕商品的ID。)
 * @return operationResult: OperationResult:1027 (返回删除操作的结果，包括状态信息，例如'success'。)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";



export class DeleteCakeMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  productID: string
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}

