"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {Cake} from "Plugins/CakeService/Objects/Cake";
import {UpdateInventoryMessage} from "Plugins/CakeService/APIs/UpdateInventoryMessage";
import EditCakeDialog from "./edit-cake-dialog";

export class InventoryDialogProps {
  cake: Cake | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  userToken: string
}

// 2. 用 React.FC 并指定这个 class 作为 Props 类型
const InventoryDialog: React.FC<InventoryDialogProps> = ({cake,isOpen,onClose,onSuccess,userToken, }) => {
  const [inventory, setInventory] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  useEffect(() => {
    if (cake) {
      setInventory(cake.inventory.toString())
    }
  }, [cake])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cake) return

    setIsLoading(true)
    new UpdateInventoryMessage(userToken, cake.productID, inventory).send(
        () => {
          toast.success("库存更新成功",)
          onSuccess()
          onClose()
        }, (err) => {
          toast.error("库存更新失败",{
            description: "请稍后重试",
          })
        }
    )
    setIsLoading(false)

  }

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
            className="sm:max-w-[500px] bg-[#f7f0e6] text-[#5e442d] rounded-2xl shadow-lg"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">更新库存</DialogTitle>
          </DialogHeader>

          {cake && (
              <div className="space-y-4">
                <div className="text-sm text-[#5e442d]">
                  <p>
                    <strong>蛋糕:</strong> {cake.name}
                  </p>
                  <p>
                    <strong>当前库存:</strong> {cake.inventory}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="inventory" className="text-[#5e442d]">新库存数量</Label>
                    <Input
                        id="inventory"
                        type="number"
                        min="0"
                        value={inventory}
                        onChange={(e) => setInventory(e.target.value)}
                        placeholder="请输入库存数量"
                        className="border-gray-300 focus:ring-[#5e442d] focus:border-[#5e442d]"
                        required
                    />
                  </div>
                </form>
              </div>
          )}

          <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="bg-[rgba(247,233,215,0.9)] text-[#5e442d] hover:bg-[#e6d5c3] rounded-md"
            >
              取消
            </Button>
            <Button
                type="submit"
                onClick={handleSubmit}
                disabled={isLoading}
                className="bg-[#5e442d] text-white hover:bg-[#4d3724] rounded-md"
            >
              {isLoading ? "更新中..." : "更新库存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )
}
export default InventoryDialog
