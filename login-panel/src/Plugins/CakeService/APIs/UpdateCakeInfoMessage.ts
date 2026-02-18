/**
 * UpdateCakeInfoMessage
 * desc: 更新蛋糕的详细信息
 * @param adminToken: String (用于验证管理员身份的Token)
 * @param productID: String (待更新的蛋糕ID)
 * @param newName: String (新的蛋糕名称，若不传则保持原名称不变)
 * @param newCategory: CakeCategory (新的蛋糕分类，预定蛋糕或现货蛋糕，若不传则保持原分类不变)
 * @param newDescription: String (新的蛋糕描述，若不传则保持原描述不变)
 * @param newPrice: Double (新的蛋糕基础价格，若不传则保持原价格不变)
 * @param newSizes: SizeOption (新的蛋糕尺寸选项列表，若不传则保持原参数不变)
 * @param newImages: String (新的蛋糕图片列表，若不传则保持原图片列表不变)
 * @return operationResult: OperationResult:1027 (表示操作结果的对象，包含操作状态等信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import {IP} from "../../../config";


export class UpdateCakeInfoMessage extends TongWenMessage {
    constructor(
        public  userToken: string,
        public  productID: string,
        public  newName: string ,
        public  newDescription: string ,
        public  newPrice: string ,
    ) {
        super()
    }
    getAddress(): string {
        return IP + ":10010"
    }
}