import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from 'framer-motion';
import { loginPagePath } from "./LoginPage";
import { UserRole } from "Plugins/UserService/Objects/UserRole";
import { MRegisterUserMessage } from "Plugins/UserService/APIs/MRegisterUserMessage";
import { StoreMainPagePath } from "Pages/Order/StoreMainPage";
import { useUserToken } from "Globals/GlobalStore";
import { AlertGadget } from "Plugins/CommonUtils/Gadgets/AlertGadget";
import logoImage from "../../assets/images/LOGO.png";
import RegisterbuttonBgImage from '../../assets/images/Register-button-bg.png';
import ScrollingBackground from '../../components/ScrollingBackground';
import Balloon from '../../components/Balloon';
import CustomModal from "../../components/CustomModal";
import ClickAnimation from "../../components/ClickAnimation";

export const mregisterPagePath = "/mregister";

export default function MRegisterPage() {
    const navigate = useNavigate();
    const user = useUserToken();
    const [phone, setPhone] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Directly use UserRole.rider since this is a rider registration page
        new MRegisterUserMessage(user, UserRole.rider, phone, username, password).send(() => {
            setLoading(false);
            setShowModal(true); // Show success modal
        }, () => {
            setLoading(false); // Stop loading on failure
        });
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

    const handleConfirm = () => {
        setShowModal(false);
        navigate(StoreMainPagePath);
    };

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                    {showModal && (
                        <CustomModal
                            isOpen={showModal}
                            title="新增一位骑手！"
                            content={<p>骑手的账户已成功创建。</p>}
                            onClose={handleConfirm}
                            onConfirm={handleConfirm}
                            confirmText="好的"
                        />
                    )}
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
                            <h2 className="text-2xl font-bold mb-4 text-[#5e442d]">注册一名骑手</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <input
                                    type="tel"
                                    placeholder="手机号"
                                    className="w-full px-4 py-2 border rounded"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="用户名"
                                    className="w-full px-4 py-2 border rounded"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="密码"
                                    className="w-full px-4 py-2 border rounded"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full text-white py-2 rounded"
                                    style={{
                                        backgroundImage: `url(${RegisterbuttonBgImage})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                    }}
                                >
                                    {loading ? '注册中...' : '立即注册'}
                                </button>
                            </form>
                            <div className="mt-4 text-center">
                                <span className="text-sm text-gray-600">已有账号？</span>
                                <button
                                    onClick={() => navigate(loginPagePath)}
                                    className="ml-2 text-sm hover:underline"
                                    style={{ textDecoration: "underline", color: "#a3754e" }}
                                >
                                    去登录
                                </button>
                            </div>
                            <Balloon />
                        </motion.div>
                    </motion.div>
                    <AlertGadget />
                </div>
            </ScrollingBackground>
        </ClickAnimation>
    );
}