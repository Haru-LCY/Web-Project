/**
 * TransactionType
 * desc: 使用枚举（enum）来定义交易类型，与 Scala 后端权威定义保持一致。
 * 这样做比直接使用字符串更安全、更易于维护。
 */
export enum TransactionType {
    // --- 与后端匹配的核心类型 ---
    TopUp = '充值',
    Payment = '下单支付',
    Refund = '退款',
    Withdrawal = '提现',
    AdminAdjustment = '管理员调整',
    DeliveryFeePayout = '向骑手支付配送费',
    Penalty = '违约扣款',

    // --- 前端专用的回退类型 ---
    Unknown = '未知类型' // 用于处理未来后端新增但前端未更新的类型
}

/**
 * 将从API收到的字符串安全地转换为TransactionType枚举成员。
 * @param typeString 来自API的原始交易类型字符串，例如 "充值", "退款" 等。
 * @returns 对应的 TransactionType 枚举成员。
 */
export function getTransactionTypeEnum(typeString: string): TransactionType {
    // Object.values() 会返回枚举的所有值: ['充值', '下单支付', '退款', ...]
    // 我们检查收到的字符串是否是这些已知值之一。
    const knownTypes = Object.values(TransactionType).filter(t => t !== TransactionType.Unknown);

    if (knownTypes.includes(typeString as any)) {
        return typeString as TransactionType;
    }

    // 如果API返回了一个我们代码里不认识的类型，在控制台给予警告，并返回 '未知类型'
    // 这样即使后端未来增加了新的类型，前端也不会崩溃。
    console.warn(`收到了未知的交易类型: "${typeString}"`);
    return TransactionType.Unknown;
}