/**
 * @desc: 获取订单列表
 * @param userToken: String (用户身份令牌，用于确认用户身份)
 * @param statuses?: OrderStatus[] (可选，订单状态过滤器，例如 ['Paid', 'Shipped'])
 * @param fromDate?: Date (可选，查询起始日期)
 * @param toDate?: Date (可选，查询结束日期)
 * @param sortBy?: String (可选，排序字段，默认为 'order_id')
 * @param sortOrder?: 'ASC' | 'DESC' (可选，排序顺序，默认为 'DESC')
 * @return result: Order[] (返回订单对象数组)
 */
import { TongWenMessage } from 'Plugins/TongWenAPI/TongWenMessage';
import { OrderStatus } from 'Plugins/OrderService/Objects/OrderStatus';
import {IP} from "../../../config"; // 假设您有订单状态的枚举

/**
 * 获取订单列表的消息类
 * 用于向后端服务发起获取订单列表的请求
 */
export class GetOrdersListMessage extends TongWenMessage {
    /**
     * @param userToken 用户的身份令牌
     * @param statuses 可选。根据一个或多个订单状态进行筛选的数组。
     * @param fromDate 可选。查询此日期之后创建的订单。
     * @param toDate 可选。查询此日期之前创建的订单。
     * @param sortBy 可选。用于排序的字段名，默认为 'order_id'。
     * @param sortOrder 可选。排序方向，'ASC' 为升序，'DESC' 为降序。默认为 'DESC'。
     */
    constructor(
        public userToken: string,
        public statuses?: OrderStatus[],
        public fromDate?: Date,
        public toDate?: Date,
        public sortBy: string = 'order_id', // 提供默认值
        public sortOrder: 'ASC' | 'DESC' = 'DESC' // 使用联合类型并提供默认值
    ) {
        super();
    }

    /**
     * 定义此API请求的目标服务地址
     * 请根据您的实际情况修改
     */
    getAddress(): string {
        // 假设获取订单列表的地址与创建订单在同一个服务
        return IP + ":10012";
    }
}
