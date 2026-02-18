import { Serializable } from 'Plugins/CommonUtils/Send/Serializable';
// 导入新的 TransactionType 枚举
import { TransactionType } from "Plugins/WalletService/Objects/TransactionType";

export class RawTransaction extends Serializable {
    constructor(



        public transactionID: string,
        public userID: string,
        public orderID: string,
        public amount: string,
        public transactionType: string,
        public timeStamp: string | null,

    ) {
        super();
    }
}