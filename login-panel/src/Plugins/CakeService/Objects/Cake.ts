/**
 * Cake
 * desc: 蛋糕产品信息
 * @param productID: String (产品的唯一标识)
 * @param storeID: String (所属店铺的唯一标识)
 * @param name: String (蛋糕名称)
 * @param category: CakeCategory (蛋糕分类)
 * @param description: String (蛋糕描述信息)
 * @param price: Double (蛋糕的基本价格)
 * @param sizes: SizeOption:1090 (可选的规格和价格信息)
 * @param images: String (蛋糕展示图片的链接列表)
 */
import { Serializable } from 'Plugins/CommonUtils/Send/Serializable'


export class Cake extends Serializable {
    constructor(
        public  productID: string,
        public  name: string,
        public  description: string,
        public  price: number,
        public  inventory: number
    ) {
        super()
    }
}


