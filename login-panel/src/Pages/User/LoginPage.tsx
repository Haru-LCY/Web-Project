import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginUserMessage } from 'Plugins/UserService/APIs/LoginUserMessage';
import { registerPagePath } from './RegisterPage';
import { setUserToken } from "Globals/GlobalStore";
import cake01Image from '../../assets/images/LoginCake/cake01.png';
import cake02Image from '../../assets/images/LoginCake/cake02.png';
import cake03Image from '../../assets/images/LoginCake/cake03.png';
import ScrollingBackground from '../../components/ScrollingBackground';
import Balloon from '../../components/Balloon';
import MainPage from '../../components/SelectedPage'

import logoImage from '../../assets/images/LOGO.png';
import loginButtonBgImage from '../../assets/images/Register-button-bg.png';
import {LoginResponse} from "Plugins/UserService/Objects/LoginResponse";

export const loginPagePath = '/login';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const [clickCount, setClickCount] = useState(0);
    const [imageVisible, setImageVisible] = useState(false);
    const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
    const [currentImage, setCurrentImage] = useState('');

    const handlePageClick = (e: React.MouseEvent) => {
        const newCount = clickCount + 1;
        setClickCount(newCount);
        setImagePosition({ x: e.clientX, y: e.clientY });
        if (newCount % 3 === 1) {
            setCurrentImage(cake01Image);
        } else if (newCount % 3 === 2) {
            setCurrentImage(cake02Image);
        } else {
            setCurrentImage(cake03Image);
        }
        setImageVisible(true);
        setTimeout(() => {
            setImageVisible(false);
        }, 600);
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            new LoginUserMessage(username, password).send(
                (info: string) => {
                    const response = JSON.parse(info) as LoginResponse;
                    if (response.status === "success" && response.userInfo) {
                        setUserToken(response.token);
                        navigate(MainPage(response.userInfo.role))
                    }
                }, (err) => {
                    setMessage(err.message || "登录时发生未知错误");
                }
            );
        } catch (err: any) {
            setMessage(err.message || "登录时发生未知错误");
        }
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
        <ScrollingBackground>
            <div
                className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
                onClick={handlePageClick}
            >
                <motion.div
                    className="flex flex-col items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div
                        className="mb-1"
                        style={{ width: 'calc(100% * 0.5)', maxWidth: '600px' }}
                        variants={itemVariants}
                    >
                        <img src={logoImage} alt="Logo" className="w-full h-auto" />
                    </motion.div>

                    <motion.div
                        className="max-w-md mx-auto mt-2 p-6 border rounded-2xl shadow relative"
                        style={{ backgroundColor: 'rgba(247, 233, 215, 0.9)' }}
                        variants={itemVariants}
                    >
                        <h2 className="text-2xl font-bold mb-4 text-[#5e442d]">登录</h2>
                        <form onSubmit={handleLogin} className="space-y-4">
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
                            {message && <div className="text-red-500 text-sm">{message}</div>}
                            <button
                                type="submit"
                                className="w-full text-white py-2 rounded"
                                style={{
                                    backgroundImage: `url(${loginButtonBgImage})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            >
                                登录
                            </button>
                        </form>
                        <div className="mt-4 text-center">
                            <span className="text-sm text-gray-600">还没有账号？</span>
                            <button
                                onClick={() => navigate(registerPagePath)}
                                className="ml-2 text-sm text-blue-600 hover:underline"
                                style={{ textDecoration: 'underline', color: '#a3754e' }}
                            >
                                去注册
                            </button>
                        </div>
                        {/* 使用气球组件 */}
                        <Balloon />
                    </motion.div>
                </motion.div>
                {imageVisible && (
                    <motion.div
                        style={{
                            position: 'fixed',
                            left: imagePosition.x - 30,
                            top: imagePosition.y,
                            zIndex: 100,
                            pointerEvents: 'none'
                        }}
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{
                            opacity: [0, 1, 0],
                            y: -50,
                            scale: [0.5, 1.2, 1]
                        }}
                        transition={{
                            duration: 0.5,
                            times: [0, 0.7, 1]
                        }}
                    >
                        <img
                            src={currentImage}
                            alt="Cake"
                            style={{ width: '40px', height: 'auto' }}
                        />
                    </motion.div>
                )}
            </div>
        </ScrollingBackground>
    );
}