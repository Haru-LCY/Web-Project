/**
 * @desc: 更新订单信息
 * @param userToken: String (用户身份令牌，用于验证操作权限)
 * @param orderID: String (需要更新的订单的ID)
 * @param newAddress: Address (可选，新的配送地址)
 * @param newRiderID: String (可选，分配或更改骑手ID)
 * @param newStatus: OrderStatus (可选，更新订单状态)
 * @return result: String (更新操作的结果，例如成功或失败信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage';
import { Address } from "Plugins/UserService/Objects/Address";
import { OrderStatus } from "Plugins/OrderService/Objects/OrderStatus";
import {IP} from "../../../config";

/**
 * 更新订单信息的消息类
 * 用于向后端服务发起更新订单信息的请求
 */
export class UpdateOrderInfoMessage extends TongWenMessage {
    /**
     * @param userToken 用户的身份令牌
     * @param orderID 要更新的订单ID
     * @param newAddress 可选的、新的配送地址。如果提供，后端会重新计算运费和总价。
     * @param newRiderID 可选的、新的骑手ID。根据用户角色（如买家、骑手）有权限限制。
     * @param newStatus 可选的、新的订单状态。
     */
    constructor(
        public userToken: string,
        public orderID: string,
        public newAddress?: Address,
        public newRiderID?: string,
        public newStatus?: OrderStatus
    ) {
        super();
    }

    // 根据您的架构，这里应返回订单服务的地址
    // 沿用范例中的地址格式
    getAddress(): string {
        return IP + ":10012";
    }
}