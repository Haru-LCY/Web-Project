/**
 * OrderItem
 * desc: 地址信息
 * @param addressID: String (地址的唯一标识)
 * @param detail: String (地址的详细信息)
 * @param region: AddressRegion:1083 (地址所属区域)
 */
import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'

import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';


export class OrderItem extends Serializable {
    constructor(
        public  productID: string,
        public  name: string,
        public  price: number,
        public number: number,
    ) {
        super()
    }
}