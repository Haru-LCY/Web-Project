/**
 * Inventory
 * desc: 库存信息，包括商品ID、店铺ID和可用库存
 * @param productID: String (商品的唯一ID)
 * @param storeID: String (店铺的唯一ID)
 * @param availableStock: Int (可用的库存数量)
 */
import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'




export class Inventory extends Serializable {
    constructor(
        public  productID: string,
        public  storeID: string,
        public  availableStock: number
    ) {
        super()
    }
}


