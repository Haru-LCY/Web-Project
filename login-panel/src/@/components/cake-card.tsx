"use client"
import React from "react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, Package, JapaneseYen } from "lucide-react"
import {Cake} from "Plugins/CakeService/Objects/Cake";
import config from 'config';
import ImageWithFallback from "./image-with-fallback";
export class CakeCardProps {
  cake: Cake
  onEdit: (cake: Cake) => void
  onDelete: (productID: string) => void
  onUpdateInventory: (cake: Cake) => void
}

// 2. 用 React.FC 并指定这个 class 作为 Props 类型
const CakeCard: React.FC<CakeCardProps> = ({cake,onEdit,onDelete,onUpdateInventory,}) => {
  const imageUrl = `${config.IP}${config.cake}${cake.productID}`

  const getInventoryStatus = (inventory: number) => {
    if (inventory === 0) return { label: "缺货", variant: "destructive" as const }
    if (inventory < 5) return { label: "库存不足", variant: "secondary" as const }
    return { label: "有库存", variant: "default" as const }
  }

  const inventoryStatus = getInventoryStatus(cake.inventory)
  return (
      <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-[#f7f2ed] rounded-lg">
      <CardHeader className="p-0">
        <div className="relative">
          <ImageWithFallback
            src={imageUrl || "/placeholder.svg"}
            alt={cake.name}
            className="w-full h-48 rounded-t-lg"
          />
          <div className="absolute top-2 right-2">
            <Badge variant={inventoryStatus.variant}>{inventoryStatus.label}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{cake.name}</h3>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">#{cake.productID.slice(0, 6)}</span>
          </div>

          <p className="text-gray-600 text-sm line-clamp-2 min-h-[2.5rem]">{cake.description}</p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-1">
              <JapaneseYen className="w-4 h-4 text-green-600" />
              <span className="font-bold text-lg text-green-600">{cake.price.toFixed(2)}</span>
            </div>

            <div className="flex items-center space-x-1">
              <Package className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-blue-600">{cake.inventory}</span>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(cake)}
          className="flex-1 hover:bg-blue-50 hover:border-blue-300"
        >
          <Edit className="w-4 h-4 mr-1" />
          编辑
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onUpdateInventory(cake)}
          className="flex-1 hover:bg-green-50 hover:border-green-300"
        >
          <Package className="w-4 h-4 mr-1" />
          库存
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(cake.productID)}
          className="hover:bg-red-50 hover:border-red-300 hover:text-red-600"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}
export default CakeCard
