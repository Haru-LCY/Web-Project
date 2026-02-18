import React, {useEffect, useRef, useState} from "react"
import { motion } from 'framer-motion';
import {Button} from "@/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import { toast } from "sonner"
import {Camera, Loader2, Phone, User} from "lucide-react"
import {setUserAvatar, useUserAvatar, useUserToken} from "Globals/GlobalStore"
import {User as UserInfo} from 'Plugins/UserService/Objects/User'
import {GetUserInfoMessage} from "Plugins/UserService/APIs/GetUserInfoMessage";
import config from "../config";
import {UserRole} from "Plugins/UserService/Objects/UserRole";
import {UpdateUserInfoMessage} from "Plugins/UserService/APIs/UpdateUserInfoMessage";
import {UpdateAvatarMessage} from "Plugins/UserService/APIs/UpdateAvatarMessage";
import {ConfirmAvatar} from "Plugins/UserService/APIs/ConfirmAvatar";
import {WalletPagePath} from "Pages/Wallet/UserWalletPage";
import {useNavigate} from "react-router-dom";
import MainPage from "./SelectedPage";
import ScrollingBackground from './ScrollingBackground';
import logoImage from '../assets/images/LOGO.png';
import Balloon from './Balloon';
import loginButtonBgImage from '../assets/images/Register-button-bg.png';

export default function UserProfile() {
    const token = useUserToken();
    const avatar = useUserAvatar();
    const defaultUser = new UserInfo(
         "123456",
         "john_doe",
         UserRole.buyer,
         "+1234567890",
         config.IP + config.avatar + "default.jpeg"
    );
    const [userInfo, setUserInfo] = useState<UserInfo>(defaultUser)

    const [isUpdatingInfo, setIsUpdatingInfo] = useState(false)
    const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const navigate = useNavigate();
    useEffect(() => {
        setUserInfo(defaultUser)
        new GetUserInfoMessage(token).send(
            (info: string) => {
                try {
                    const raw = JSON.parse(info);
                    const userData: UserInfo = UserInfo.fromJSON(raw);
                    setUserInfo(userData);
                } catch (err) {
                    console.error('获取用户信息失败:', err);
                }
            },
            (err: any) => {
                console.error('获取用户信息失败:', err);
            }
        );
    }, []);
    const ErrorToast = (msg: string, error: unknown) => {
        toast.error(msg, {
            description: error instanceof Error ? error.message : "请稍后重试",
        });
    };


    const handleInfoUpdate = async () => {
        setIsUpdatingInfo(true)
        // 调用更新用户信息API
        console.log("upd",token, userInfo.username, userInfo.phone_number)
        new UpdateUserInfoMessage(token, userInfo.username, userInfo.phone_number).send(
            () => {
                toast.success("更新成功",{
                    description: "个人信息已成功更新",
                })
            }, (err) =>{
                console.log("wrong")
                ErrorToast("更新失败",err)
            }
        )
        setIsUpdatingInfo(false)
    }
    const handleAvatarClick = () => {
        fileInputRef.current?.click()
    }
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return
        if (!file.type.startsWith("image/")) {
            toast.error("文件类型错误",{
                description: "请选择图片文件",
            })
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("文件过大",{
                description: "图片大小不能超过5MB",
            })
            return
        }
        setIsUpdatingAvatar(true)
        try {
            new UpdateAvatarMessage(token).send(
                async (info: string) => {
                    const url : string = JSON.parse(info)
                    const uploadResponse = await fetch(url, {
                        method: "PUT",
                        body: file,
                        headers: {
                            "Content-Type": file.type,
                        },
                    })
                    if (!uploadResponse.ok) {
                        throw new Error("头像上传失败")
                    }
                    const newAvatarUrl = url || URL.createObjectURL(file)
                    new ConfirmAvatar(token,url).send(
                        (info) => {
                            const newUrl = JSON.parse(info)
                            setUserAvatar(newUrl)
                            setUserInfo(prev => prev.withAvatarID(newUrl))
                        },() => {
                            throw new Error("头像链接回传失败")
                        }
                    )
                    toast.success("头像更新成功",{
                        description: "您的头像已成功更新",
                    })
                },() => {
                    throw new Error("获取上传链接失败")
                }
            )
        } catch (error) {
            ErrorToast("头像更新失败", error)
        }
        setIsUpdatingAvatar(false)
    }

    // 动画 variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };
    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5
            }
        },
    };

    return (
        <ScrollingBackground>
            <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <motion.div
                    className="flex flex-col items-center w-full"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div
                        className="mb-1"
                        style={{ width: 'calc(100% * 0.2)', maxWidth: '600px', marginBottom: '0.5rem' }}
                        variants={itemVariants}
                    >
                        <img src={logoImage} alt="Logo" className="w-full h-auto" />
                    </motion.div>
                    <motion.div
                        className="mx-auto mt-0 p-6 border rounded-2xl shadow relative"
                        style={{ backgroundColor: 'rgba(247, 233, 215, 0.9)', width: '50%' }}
                        variants={itemVariants}
                    >
                        <h2 className="text-2xl font-bold mb-4 text-[#5e442d] text-center">个人信息设置</h2>
                        <form className="space-y-4">
                            {/* 头像上传区域 */}
                            <div className="flex flex-col items-center space-y-4">
                                <div className="relative">
                                    <Avatar className="w-24 h-24 cursor-pointer hover:opacity-80 transition-opacity">
                                        <AvatarImage src={avatar || "/placeholder.svg"} alt="用户头像" />
                                        <AvatarFallback>
                                            <User className="w-12 h-12" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                                        onClick={handleAvatarClick}
                                        disabled={isUpdatingAvatar}
                                    >
                                        {isUpdatingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                                    </Button>
                                </div>
                                <p className="text-sm text-gray-600">点击头像更换图片</p>
                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                            </div>
                            {/* 用户信息表单 */}
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="username" className="flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        用户名
                                    </Label>
                                    <Input
                                        id="username"
                                        type="text"
                                        value={userInfo.username}
                                        onChange={(e) =>
                                            setUserInfo(prev => prev.withUsername(e.target.value))
                                        }
                                        placeholder="请输入用户名"
                                        className="w-full"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="w-4 h-4" />
                                        手机号码
                                    </Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        value={userInfo.phone_number}
                                        onChange={(e) =>
                                            setUserInfo(prev => prev.withPhoneNumber(e.target.value))
                                        }
                                        placeholder="请输入手机号码"
                                        className="w-full"
                                    />
                                </div>
                            </div>
                            {/* 保存按钮 */}
                            <div className="flex w-full space-x-4 mt-8">
                                <Button
                                    onClick={() => navigate(MainPage(userInfo.role))}
                                    variant="outline"
                                    className="w-full"
                                    size="lg"
                                    type="button"
                                >
                                    返回主页
                                </Button>
                                <Button
                                    onClick={handleInfoUpdate}
                                    disabled={isUpdatingInfo || !userInfo.username.trim() || !userInfo.phone_number.trim()}
                                    className="w-full bg-[#a3754e] text-white"
                                    size="lg"
                                    type="button"
                                >
                                    {isUpdatingInfo ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            更新中...
                                        </>
                                    ) : (
                                        "保存更改"
                                    )}
                                </Button>
                            </div>
                        </form>
                        {/* 气球动画 */}
                        <Balloon />
                    </motion.div>
                </motion.div>
            </div>
        </ScrollingBackground>
    )
}
