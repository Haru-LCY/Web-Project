export enum AddressRegion {
    regionA = 'A区',
    regionB = 'B区',
    regionC = 'C区'
}

export const addressRegionList = Object.values(AddressRegion)

export function getAddressRegion(newType: string): AddressRegion {
    return addressRegionList.filter(t => t === newType)[0]
}
