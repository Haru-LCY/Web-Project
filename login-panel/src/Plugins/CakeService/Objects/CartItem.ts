import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'


export class CartItem extends Serializable {
    constructor(
        public  name: string,
        public  price: number,
        public  productID: string,
        public  number: number,
    ) {
        super()
    }
}
