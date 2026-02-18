/**
 * @desc: 创建新订单
 * @param userToken: String (用户身份令牌，用于确认用户身份)
 * @param address: Address (订单的配送地址对象)
 * @param items: OrderItem[] (订单包含的商品列表)
 * @return result: String (创建订单的操作结果，例如订单ID或成功/失败状态)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage'
import { AddressRegion } from 'Plugins/UserService/Objects/AddressRegion';
import {Address} from "Plugins/UserService/Objects/Address";
import {OrderItem} from "Plugins/OrderService/Objects/OrderItem";
import {IP} from "../../../config";


/**
 * 创建新订单的消息类
 * 用于向后端服务发起创建订单的请求
 */
export class AddOrderMessage extends TongWenMessage {
    /**
     * @param userToken 用户的身份令牌
     * @param items 订单中的商品数组，每个元素是一个元组 [productID, name, price, quantity]
     * @param address 完整的配送地址信息
     */
    constructor(
        public userToken: string,
        // 【修改】将类型从对象数组改为元组数组
        public items: { productID: string; name: string; price: number; number: number }[],
        public address: Address,
    ) {
        super();
    }
    getAddress(): string {
        return IP + ":10012"
    }
}