import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {setUserAvatar, setUserToken, useUserAvatar} from 'Globals/GlobalStore';
import { useUserToken } from 'Globals/GlobalStore';
import { GetUserInfoMessage } from 'Plugins/UserService/APIs/GetUserInfoMessage'; // 根据实际路径调整

import {User} from "Plugins/UserService/Objects/User";
import  { loginPagePath }  from 'Pages/User/LoginPage';
import  {registerPagePath}  from 'Pages/User/RegisterPage';
import  {AddressPagePath}  from 'Pages/AddressPage';
import config,{defaultAvatar} from '../config';
import {Address} from "Plugins/UserService/Objects/Address";
import {LogoutUserMessage} from "Plugins/UserService/APIs/LogoutUserMessage"
import LogoutSuccessModal from "../components/logout-success-modal"
import {OrderListPagePath} from "Pages/Order/OrderListPage";
import {WalletPagePath} from "Pages/Wallet/UserWalletPage";


// 角色徽章配置
const ROLE_BADGES = {
    buyer: { color: 'text-blue-500', label: '用户' },
    rider: { color: 'text-green-500', label: '骑手' },
    store: { color: 'text-yellow-500', label: '商铺' }
};
function logout(token:string){
    new LogoutUserMessage(token).send(
        () =>{
            console.log("Sucessfully logged out")
        },
        (err: any) => {
            const errorMessage = err.message || '网络连接错误，请稍后再试。';
            console.error(errorMessage)
        }
    );
    setUserToken(null);
    setUserAvatar(null);
}
const UserAvatarMenu = () => {

    const token = useUserToken();
    const avatar = useUserAvatar();
    const [user, setUser] = useState<User | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const [showModal, setShowModal] = useState(false)
    const defualtAvatar = defaultAvatar
    // 获取用户信息
    useEffect(() => {
        if (token) {
            setLoading(true);
            new GetUserInfoMessage(token).send(
                (info: string) => {
                    try {
                        const userData: User = JSON.parse(info);
                        setUser(userData);
                        setUserAvatar(config.IP + config.avatar + userData.avatar_id)
                    } catch (err) {
                        console.error('获取用户信息失败:', err);
                    }
                    setLoading(false);
                },
                (err: any) => {
                    console.error('获取用户信息失败:', err);
                    setUserToken(null);
                    setUserAvatar(defualtAvatar);
                    setLoading(false);
                }
            );
        } else {
            setUser(null);
            setUserAvatar(defualtAvatar)
        }
    }, [token, logout]);

    // 点击外部关闭菜单
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 处理登出
    const handleLogout = () => {
        logout(token);
        setIsMenuOpen(false);
        setShowModal(true)
        // 可添加重定向到首页的逻辑
    };

    // 渲染角色徽章
    const renderRoleBadge = () => {
        if (!user?.role) return null;

        const roleConfig = ROLE_BADGES[user.role as keyof typeof ROLE_BADGES] ||
            { color: 'text-gray-500', label: user.role };

        return (
            <div className={`flex items-center ${roleConfig.color} font-medium`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style={{ }}>
                    <path d="M16 8C16 6.84375 15.25 5.84375 14.1875 5.4375C14.6562 4.4375 14.4688 3.1875 13.6562 2.34375C12.8125 1.53125 11.5625 1.34375 10.5625 1.8125C10.1562 0.75 9.15625 0 8 0C6.8125 0 5.8125 0.75 5.40625 1.8125C4.40625 1.34375 3.15625 1.53125 2.34375 2.34375C1.5 3.1875 1.3125 4.4375 1.78125 5.4375C0.71875 5.84375 0 6.84375 0 8C0 9.1875 0.71875 10.1875 1.78125 10.5938C1.3125 11.5938 1.5 12.8438 2.34375 13.6562C3.15625 14.5 4.40625 14.6875 5.40625 14.2188C5.8125 15.2812 6.8125 16 8 16C9.15625 16 10.1562 15.2812 10.5625 14.2188C11.5938 14.6875 12.8125 14.5 13.6562 13.6562C14.4688 12.8438 14.6562 11.5938 14.1875 10.5938C15.25 10.1875 16 9.1875 16 8ZM11.4688 6.625L7.375 10.6875C7.21875 10.8438 7 10.8125 6.875 10.6875L4.5 8.3125C4.375 8.1875 4.375 7.96875 4.5 7.8125L5.3125 7C5.46875 6.875 5.6875 6.875 5.8125 7.03125L7.125 8.34375L10.1562 5.34375C10.3125 5.1875 10.5312 5.1875 10.6562 5.34375L11.4688 6.15625C11.5938 6.28125 11.5938 6.5 11.4688 6.625Z"></path>
                </svg>
                {roleConfig.label}
            </div>
        );
    };


    return (
        <div className="relative" ref={menuRef}>
            {/* 头像按钮 */}
            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center justify-center rounded-full overflow-hidden border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 w-10 h-10 focus:outline-none focus:ring-2 focus:ring-blue-400"
                aria-label="用户菜单"
            >
                {loading ? (
                    <div className="animate-pulse bg-gray-200 rounded-full w-full h-full" />
                ) :
                    <img
                        src={avatar}
                        alt="用户头像"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            console.error("  - 错误：头像图片加载失败！将使用默认头像。",avatar);
                            e.currentTarget.src = defaultAvatar;
                        }}
                    />
                 }
            </button>

            {/* 下拉菜单 */}
            {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[rgba(247,233,215,0.9)] rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 transition-all duration-300 transform origin-top-right">
                    {token && user ? (
                        <>
                            {/* 用户信息头部 */}
                            <div className="p-4 bg-[rgba(247,233,215,0.9)] border-b">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 mr-3">
                                        {/*<div className="w-12 h-12 rounded-full bg-[#5e442d] flex items-center justify-center text-white font-bold">*/}
                                        {/*    {user.username?.charAt(0).toUpperCase() || 'U'}*/}
                                        {/*</div>*/}
                                        <img
                                            src={avatar}
                                            alt="用户头像"
                                            className="w-12 h-12 rounded-full object-cover border-2 border-white"
                                            onError={(e) => (e.currentTarget.src = defaultAvatar)}
                                        />
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <h3 className="font-semibold text-[#5e442d] truncate m-0">
                                            {user.username || '用户'}
                                        </h3>
                                        {renderRoleBadge()}
                                    </div>
                                </div>
                            </div>

                            {/* 菜单选项 */}
                            <div className="py-2">
                                <Link
                                    to={AddressPagePath}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center px-4 py-3 text-[#5e442d] hover:bg-[#f7e9d7] transition-colors"
                                >
                                    <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2C8.686 2 6 4.686 6 8c0 3.314 3.686 8 6 8s6-4.686 6-8c0-3.314-2.686-6-6-6zM12 10a2 2 0 110-4 2 2 0 010 4z" />
                                    </svg>
                                    修改地址
                                </Link>

                                <Link
                                    to={OrderListPagePath}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center px-4 py-3 text-[#5e442d] hover:bg-[#f7e9d7] transition-colors"
                                >
                                    <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    查询历史订单
                                </Link>

                                <Link
                                    to={WalletPagePath}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center px-4 py-3 text-[#5e442d] hover:bg-[#f7e9d7] transition-colors"
                                >
                                    <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                                        />
                                    </svg>
                                    进入钱包
                                </Link>
                            </div>

                            {/* 底部操作 */}
                            <div className="border-t py-2 bg-[#f7e9d7]">
                                <Link
                                    // to={UserInfoPagePath} need to be changed back
                                    to={"/pages"}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center px-4 py-3 text-[#5e442d] hover:bg-[#e6d3c2] transition-colors"
                                >
                                    <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    修改个人信息
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-[#e6d3c2] transition-colors"
                                >
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    退出登录
                                </button>
                            </div>
                        </>
                    ) : (
                        // 未登录状态
                        <div className="p-4">
                            <h3 className="text-[#5e442d] mb-3 font-medium">您尚未登录</h3>
                            <div className="flex flex-col space-y-2">
                                <Link
                                    to={loginPagePath}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 bg-[#a3754e] text-white rounded-lg text-center hover:bg-[#8b5e3c] transition-colors"
                                >
                                    登录账号
                                </Link>
                                <Link
                                    to={registerPagePath}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 border border-[#a3754e] text-[#5e442d] rounded-lg text-center hover:bg-[#f7e9d7] transition-colors"
                                >
                                    注册账号
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <LogoutSuccessModal isOpen={showModal} onClose={() => setShowModal(false)} />
        </div>


    );
};

export default UserAvatarMenu;
