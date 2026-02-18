// import React from 'react';
// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import LogoutSuccessModal from "../components/logout-success-modal"
//
// export default function DemoPage() {
//   const [showModal, setShowModal] = useState(false)
//
//   const handleLogout = () => {
//     // 这里可以添加实际的登出逻辑
//     // 比如调用API、清除token等
//
//     // 显示成功弹窗
//     setShowModal(true)
//   }
//
//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
//       <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
//         <h1 className="text-2xl font-bold text-gray-900 mb-4">用户中心</h1>
//         <p className="text-gray-600 mb-6">点击下方按钮模拟登出操作</p>
//         <Button onClick={handleLogout} variant="outline" className="w-full bg-transparent">
//           退出登录
//         </Button>
//       </div>
//
//       <LogoutSuccessModal isOpen={showModal} onClose={() => setShowModal(false)} />
//     </div>
//   )
// }
"use client"

// import { useState } from "react"
import React from 'react';
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export default function DemoPage(){
    return (
        <Button
            variant="outline"
            onClick={() =>
                toast.success("Event has been created", {
                    description: "Sunday, December 03, 2023 at 9:00 AM",
                    action: {
                        label: "Undo",
                        onClick: () => console.log("Undo"),
                    },
                })
            }
        >
            Show Toast
        </Button>
    )
}