import { Serializable } from 'Plugins/CommonUtils/Send/Serializable';
// 导入新的 TransactionType 枚举
import { TransactionType } from "Plugins/WalletService/Objects/TransactionType";

export class Transaction extends Serializable {
    constructor(
        public transactionID: string,
        public userID: string,
        public orderID: string,
        public amount: number,
        public transactionType: TransactionType, // <--- 类型已更新为枚举
        public timeStamp: string | null
    ) {
        super();
    }
}