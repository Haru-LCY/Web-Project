import React, {useEffect} from 'react';
import { useState } from "react"
import { useNavigate } from 'react-router-dom';
import { CheckCircle, LogOut } from "lucide-react"
import { Button } from "../@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../@/components/ui/dialog"

type LogoutSuccessModalProps = {
  isOpen: boolean
  onClose?: () => void
}

export default function LogoutSuccessModal({ isOpen, onClose }: LogoutSuccessModalProps) {
  const navigate = useNavigate()
  const [isNavigating, setIsNavigating] = useState(false)
  // useEffect(() => {
  //   fetchData();
  // }, [, fetchData]);
  const handleConfirm = async () => {
    setIsNavigating(true)

    // 可以在这里添加一些清理逻辑，比如清除本地存储等
    // localStorage.removeItem('token')
    // sessionStorage.clear()

    // 延迟一下让用户看到加载状态
    await new Promise((resolve) => setTimeout(resolve, 500))

    // 跳转到首页
    navigate("/")
    setIsNavigating(false)
    // 调用关闭回调
    onClose?.()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" style={{ backgroundColor: 'rgba(247, 233, 215, 0.9)' }}>
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-[#a3754e] rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-xl font-semibold text-[#5e442d]">登出成功</DialogTitle>
          <DialogDescription className="text-[#5e442d]">您已成功退出登录，感谢您的使用！</DialogDescription>
        </DialogHeader>

        <DialogFooter className="sm:justify-center">
          <Button
            onClick={handleConfirm}
            disabled={isNavigating}
            className="w-full sm:w-auto bg-[#a3754e] hover:bg-[#8b5e3c] text-white px-8"
          >
            {isNavigating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                跳转中...
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4 mr-2" />
                返回首页
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
