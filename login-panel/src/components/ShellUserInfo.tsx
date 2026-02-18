import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"            // 或者 next/router 的 useRouter
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useUserToken } from "Globals/GlobalStore"
import UserProfile from "./UserInfo";

export default function ShellUserProfile() {
    const token = useUserToken()
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!token) {
            // 打开弹窗
            setOpen(true)
            // 3 秒后跳转登录页
            const timer = window.setTimeout(() => {
                navigate("/login", { replace: true })
            }, 3000)
            return () => window.clearTimeout(timer)
        }
    }, [token, navigate])

    return (
        <>
            {/* 弹窗 */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    {/* 这个 Trigger 可留空，因为我们手动用 open 来控制 */}
                    <></>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md" style={{ backgroundColor: 'rgba(247, 233, 215, 0.9)' }}>
                    <DialogHeader className="text-center space-y-4">
                        <DialogTitle className="text-xl font-semibold text-[#5e442d]">未登录</DialogTitle>
                        <DialogDescription className="text-[#5e442d]">
                            您尚未登录，请登录后继续操作。
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="sm:justify-center">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setOpen(false)
                                navigate("/login", { replace: true })
                            }}
                            className="w-full sm:w-auto bg-[#a3754e] hover:bg-[#8b5e3c] text-white px-8 border-none"
                        >
                            立即跳转
                        </Button>
                        <Button
                            onClick={() => {
                                setOpen(false)
                            }}
                            className="border border-[#a3754e] text-[#a3754e] bg-transparent hover:bg-[#f7e9d7]"
                        >
                            稍后再说
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 如果有 token，就渲染正常页面内容 */}
            {token && <UserProfile />}
        </>
    )
}