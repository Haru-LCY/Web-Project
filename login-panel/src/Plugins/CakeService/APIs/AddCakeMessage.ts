/**
 * AddCakeMessage
 * desc: 上架蛋糕商品并返回生成的产品ID。
 * @param adminToken: String (管理员身份令牌，用于校验其合法性。)
 * @param name: String (蛋糕名称。)
 * @param category: CakeCategory (蛋糕分类：预定蛋糕或现货蛋糕。)
 * @param description: String (蛋糕描述。)
 * @param price: Double (蛋糕基础价格。)
 * @param sizes: SizeOption (蛋糕的尺寸选项，每个尺寸对应一个价格。)
 * @param images: String (蛋糕展示图片地址。)
 * @return cakeResponse: CakeResponse:1065 (上架成功后返回的产品ID。)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";


export class AddCakeMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  name: string,
        public  description: string,
        public  price: string,
        //     public  images: string[]
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}

