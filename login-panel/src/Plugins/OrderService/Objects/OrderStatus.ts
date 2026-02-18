/**
 * 订单状态枚举
 */
export enum OrderStatus {
    PendingPayment = '待支付',
    Paid = '已支付',
    PendingDelivery = '等待配送',
    Delivering = '配送中',
    Delivered = '已送达',
    Completed = '已完成',
    AfterSales = '售后中'
}

/**
 * 订单状态的列表，方便在前端组件中使用
 * @example
 * // ['待支付', '已支付', '等待配送', '配送中', '已送达', '已完成']
 */
export const orderStatusList = Object.values(OrderStatus);

/**
 * 根据字符串获取对应的订单状态枚举成员
 * @param status - 订单状态的字符串描述, e.g., '待支付'
 * @returns 匹配的 OrderStatus 枚举成员，如果未找到则返回 undefined
 */
export function getOrderStatus(status: string): OrderStatus | undefined {
    // 使用 Object.entries 从键值对中查找，确保返回的是枚举类型而不是字符串值
    return (Object.entries(OrderStatus) as [keyof typeof OrderStatus, OrderStatus][])
        .find(([, value]) => value === status)?.[1];
}

/**
 * (备选方案) 一个更简单的 get 函数，直接返回字符串值
 * @param status - 订单状态的字符串描述, e.g., '待支付'
 * @returns 匹配的订单状态字符串，如果未找到则返回 undefined
 */
export function getOrderStatusValue(status: string): OrderStatus | undefined {
    return orderStatusList.find(t => t === status);
}

