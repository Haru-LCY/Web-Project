/**
 * @desc: 更新售后信息
 * @param userToken: String (用户身份令牌，用于验证操作权限，仅限店家)
 * @param orderID: String (需要更新售后的订单ID)
 * @param seller_feedback: String (店家提供的处理反馈)
 * @param status: AfterSalesStatus (新的售后状态，如已批准、已拒绝等)
 * @return result: String (更新操作的结果，例如成功信息)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage';
// 假设 AfterSalesStatus 的定义位置，仿照 OrderStatus 的路径
import { IP } from "../../../config";
import {AfterSalesStatus} from "Plugins/OrderService/Objects/AfterSalesStatus";

/**
 * 更新售后信息的消息类
 * 用于向后端服务发起更新售后状态和卖家反馈的请求
 */
export class UpdateAfterSalesMessage extends TongWenMessage {
    /**
     * @param userToken 用户的身份令牌（必须是店家角色）
     * @param orderID 要更新售后的订单ID
     * @param seller_feedback 店家填写的反馈信息
     * @param status 新的售后状态
     */
    constructor(
        public userToken: string,
        public orderID: string,
        public seller_feedback: string,
        public status: AfterSalesStatus
    ) {
        super();
    }

    /**
     * 根据后端服务架构，返回售后服务的地址
     * @returns 售后服务的网络地址 (IP:Port)
     */
    getAddress(): string {
        return IP + ":10012";
    }
}