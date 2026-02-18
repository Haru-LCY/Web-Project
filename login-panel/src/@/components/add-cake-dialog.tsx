"use client"

import React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {AddCakeMessage} from "Plugins/CakeService/APIs/AddCakeMessage";
import CakeCard from "./cake-card";

export class AddCakeDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  userToken: string
}

const AddCakeDialog: React.FC<AddCakeDialogProps> = ({isOpen,onClose,onSuccess,userToken,}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    new AddCakeMessage(userToken, formData.name, formData.description, formData.price).send(
        (info: string) => {
          const productID = JSON.parse(info)
          toast("添加成功",{
            description: `新蛋糕ID: ${productID}`,
          })
          setFormData({ name: "", description: "", price: "" })
          onSuccess()
          onClose()
        },() => {
          toast.error("添加失败",{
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
            <DialogTitle className="text-xl font-bold">添加新蛋糕</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#5e442d]">蛋糕名称</Label>
              <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入蛋糕名称"
                  className="border-gray-300 focus:ring-[#5e442d] focus:border-[#5e442d]"
                  required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-[#5e442d]">描述</Label>
              <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="请输入蛋糕描述"
                  rows={3}
                  className="border-gray-300 focus:ring-[#5e442d] focus:border-[#5e442d]"
                  required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-[#5e442d]">价格 (¥)</Label>
              <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                  placeholder="请输入价格"
                  className="border-gray-300 focus:ring-[#5e442d] focus:border-[#5e442d]"
                  required
              />
            </div>
          </form>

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
              {isLoading ? "添加中..." : "添加蛋糕"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}
export default AddCakeDialog
