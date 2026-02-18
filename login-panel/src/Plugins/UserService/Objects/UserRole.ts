export enum UserRole {
    buyer = 'buyer',
    rider = 'rider',
    store = 'store'
}

export const userRoleList = Object.values(UserRole)

export function getUserRole(newType: string): UserRole {
    return userRoleList.filter(t => t === newType)[0]
}
