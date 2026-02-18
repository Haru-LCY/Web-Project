import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from 'framer-motion';
import { loginPagePath } from "./LoginPage";
import { getUserRole, UserRole } from "Plugins/UserService/Objects/UserRole";
import logoImage from "../../assets/images/LOGO.png";
import RegisterbuttonBgImage from '../../assets/images/Register-button-bg.png';
import { registerSuccessPagePath } from './RegisterSuccessPage';
import { RegisterUserMessage } from "Plugins/UserService/APIs/RegisterUserMessage";
import ScrollingBackground from '../../components/ScrollingBackground';
import Balloon from "../../components/Balloon";
import ClickAnimation from "../../components/ClickAnimation";

export const registerPagePath = "/register";

export default function RegisterPage() {
    const role = UserRole.buyer;
    const [phoneNumber, setPhoneNumber] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const navigate = useNavigate();
    // const [bgImageHeight, setBgImageHeight] = useState(0);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setIsSuccess(false);
        try {
            new RegisterUserMessage(role, phoneNumber, username, password).send(
                () => {
                    setIsSuccess(true);
                    setMessage("注册成功！即将跳转到登录页面...");
                    setTimeout(() => {
                        navigate(registerSuccessPagePath);
                    }, 1500);
                },
                (err: any) => {
                    setIsSuccess(false);
                    setMessage(err.message || "注册失败");
                }
            );
        } catch (err: any) {
            setIsSuccess(false);
            setMessage(err.message || "注册失败");
        }
        // setTimeout(() => {
        //     if (username === "error") {
        //         setIsSuccess(false);
        //         setMessage("模拟的错误：用户名已存在");
        //     }
        //     else if (username && password && phoneNumber) {
        //         setIsSuccess(true);
        //         setMessage("注册成功！即将跳转到登录页面...");
        //         setTimeout(() => {
        //             history.push(registerSuccessPagePath);
        //         }, 1500);
        //     }
        //     else {
        //         setIsSuccess(false);
        //         setMessage("请填写所有必填项");
        //     }
        // }, 500);
    };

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
        <ClickAnimation>
        <ScrollingBackground>
            <div
                className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
            >

                    <motion.div
                        className="flex flex-col items-center"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <motion.div
                            className="mb-1"
                            style={{ width: "calc(100% * 0.5)", maxWidth: "600px" }}
                            variants={itemVariants}
                        >
                            <img
                                src={logoImage}
                                alt="Logo"
                                className="w-full h-auto"
                            />
                        </motion.div>
                        <motion.div
                            className="max-w-md mx-auto mt-2 p-6 border rounded-2xl shadow"
                            style={{ backgroundColor: "rgba(247, 233, 215, 0.9)", position: "relative" }}
                            variants={itemVariants}
                        >
                            <h2 className="text-2xl font-bold mb-4 text-[#5e442d]">注册</h2>
                            <form onSubmit={handleRegister} className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="用户名"
                                    className="w-full px-4 py-2 border rounded"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="密码"
                                    className="w-full px-4 py-2 border rounded"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="电话号码"
                                    className="w-full px-4 py-2 border rounded"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                />
                                {message && (
                                    <div className={`text-sm ${isSuccess ? 'text-green-500' : 'text-red-500'}`}>
                                        {message}
                                    </div>
                                )}
                                <button
                                    type="submit"
                                    className="w-full text-white py-2 rounded"
                                    style={{
                                        backgroundImage: `url(${RegisterbuttonBgImage})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                    }}
                                >
                                    注册
                                </button>
                            </form>
                            <div className="mt-4 text-center">
                                <span className="text-sm text-gray-600">已有账号？</span>
                                <button
                                    onClick={() => navigate(loginPagePath)}
                                    className="ml-2 text-sm text-blue-600 hover:underline"
                                    style={{ textDecoration: "underline", color: "#a3754e"}}
                                >
                                    去登录
                                </button>
                            </div>
                            <Balloon />
                        </motion.div>
                    </motion.div>

            </div>
    </ScrollingBackground>
            </ClickAnimation>
    );
}