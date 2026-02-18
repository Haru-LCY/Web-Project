import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";

export class    TopUpMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  amount : number,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10013"
    }
}