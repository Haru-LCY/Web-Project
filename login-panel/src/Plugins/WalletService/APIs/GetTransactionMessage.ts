import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class    GetTransactionMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10013"
    }
}