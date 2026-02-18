"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {Cake} from "Plugins/CakeService/Objects/Cake";
import { toast } from "sonner"
import {UpdateCakeInfoMessage} from "Plugins/CakeService/APIs/UpdateCakeInfoMessage";
import {UpdateCakeAvatar} from "Plugins/UserService/APIs/UpdateCakeAvatar";
import CakeCard from "./cake-card";
import config from "../../config";
import ImageWithFallback from "./image-with-fallback";


export class EditCakeDialogProps {
  cake: Cake | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  userToken: string
}

const EditCakeDialog: React.FC<EditCakeDialogProps> = ({cake,isOpen,onClose,onSuccess,userToken,}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false)
  useEffect(() => {
    if (cake) {
      setFormData({
        name: cake.name,
        description: cake.description,
        price: cake.price.toString(),
      })
      setPreviewUrl(`${config.IP}${config.cake}${cake.productID}`)
    }
    setPreviewUrl(`${config.IP}${config.cake}`)
    setSelectedFile(null)
  }, [cake])
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setIsChangeAvatar(true)
    }
  }

  const handleUploadImage = async () => {
    if (!cake || !selectedFile) return
    setIsUploadingImage(true)
    // 获取预签名URL
    new UpdateCakeAvatar(userToken,cake.productID).send(
        async (info: string) =>{
          const url = JSON.parse(info)

          console.log(url)
          const uploadResponse = await fetch(url, {
            method: 'PUT',
            body: selectedFile,
            headers: {
              'Content-Type': selectedFile.type,
            },
          })
          toast.success( "图片上传成功",{
            description: `蛋糕图片已更新`,
          })
          onSuccess()
        },(err) =>{
          toast.error("图片上传失败",{
            description: "请稍后重试",
          })
        }
    )
    setIsUploadingImage(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cake) return
    if(isChangeAvatar){
      await handleUploadImage()
      setIsChangeAvatar(false)
    }
    setIsLoading(true)
    new UpdateCakeInfoMessage(userToken,cake.productID,formData.name,formData.description,formData.price).send(
        () => {
          toast.success("更新成功")
          onSuccess()
          onClose()
        },(err) => {
          toast.error("更新失败",{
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
            <DialogTitle className="text-xl font-bold">编辑蛋糕信息</DialogTitle>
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

            <div className="space-y-3">
              <Label className="text-[#5e442d]">蛋糕图片</Label>
              <div className="justify-center">
                <div className="relative">
                  <ImageWithFallback
                      src={previewUrl || "/placeholder.svg"}
                      alt={cake?.name || "蛋糕图片"}
                      className="w-full h-48 rounded-t-lg"
                  />
                  {selectedFile && (
                      <>
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">新图片</div>
                      </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Input type="file" accept="image/*" onChange={handleFileChange} className="cursor-pointer" />
                <p className="text-xs text-gray-500">支持 JPG, PNG, GIF 格式，建议尺寸 400x300</p>
              </div>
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
              {isLoading ? "更新中..." : "保存更改"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )
}
export default EditCakeDialog
