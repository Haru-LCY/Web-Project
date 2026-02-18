import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class    AllTransactionMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10013"
    }
}