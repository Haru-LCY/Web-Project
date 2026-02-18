/**
 * After-sales status enumeration.
 */
export enum AfterSalesStatus {
    Pending = '售后中',      // After-sales request is being processed
    Rejected = '售后驳回',    // After-sales request has been rejected
    Completed = '售后已完成'  // After-sales process is complete
}

/**
 * A list of after-sales statuses, convenient for use in front-end components.
 * @example
 * // ['售后中', '售后驳回', '售后已完成']
 */
export const afterSalesStatusList = Object.values(AfterSalesStatus);

/**
 * Gets the corresponding after-sales status enum member from a string.
 * @param status - The string description of the after-sales status, e.g., '售后中'.
 * @returns The matching AfterSalesStatus enum member, or undefined if not found.
 */
export function getAfterSalesStatus(status: string): AfterSalesStatus | undefined {
    // Find from key-value pairs to ensure the enum type is returned, not just the string value.
    return (Object.entries(AfterSalesStatus) as [keyof typeof AfterSalesStatus, AfterSalesStatus][])
        .find(([, value]) => value === status)?.[1];
}

/**
 * (Alternative) A simpler get function that directly returns the string value.
 * @param status - The string description of the after-sales status, e.g., '售后中'.
 * @returns The matching after-sales status string, or undefined if not found.
 */
export function getAfterSalesStatusValue(status: string): AfterSalesStatus | undefined {
    return afterSalesStatusList.find(t => t === status);
}