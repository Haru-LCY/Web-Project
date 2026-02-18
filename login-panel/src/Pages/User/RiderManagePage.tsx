import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useUserToken } from "Globals/GlobalStore";
import ScrollingBackground from '../../components/ScrollingBackground';
import ClickAnimation from '../../components/ClickAnimation';
import { GetAllRiderMessage } from 'Plugins/UserService/APIs/GetAllRiderMessage';
import { User } from 'Plugins/UserService/Objects/User';
import { UserRole } from 'Plugins/UserService/Objects/UserRole';

export const RiderManagementPagePath = "/riders";

export default function RiderManagementPage() {
    const [riders, setRiders] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Hooks
    const navigate = useNavigate();
    const userToken = useUserToken();

    const fetchRiders = () => {
        setLoading(true);
        setError(null);
        new GetAllRiderMessage(userToken).send(
            (info: string) => {
                try {
                    const allUsers: User[] = JSON.parse(info);
                    const filteredRiders = allUsers.filter(user => user.role === UserRole.rider);
                    if (filteredRiders.length > 0) {
                        setRiders(filteredRiders);
                    } else {
                        setError('暂无骑手信息或数据格式错误');
                        setRiders([]);
                    }
                } catch (e) {
                    setError('解析骑手数据失败，请检查返回格式');
                    setRiders([]);
                } finally {
                    setLoading(false);
                }
            },
            (err: any) => {
                setError(err.message || '获取骑手列表失败');
                setLoading(false);
            }
        );
    };

    useEffect(() => {
        if (userToken) {
            fetchRiders();
        } else {
            setError("用户未登录，无法获取信息");
            setLoading(false);
        }
    }, [userToken]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
    };

    const renderRiderCard = (rider: User) => (
        <motion.div
            key={rider.userID}
            className="rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white"
            style={{ backgroundColor: '#fff3e3' }}
            variants={itemVariants}
        >
            <div className="p-5 flex items-center">
                <span className="text-3xl mr-4" role="img" aria-label="rider">🚴‍♂️</span>
                <div className="flex-1">
                    <div className="font-bold text-lg text-gray-800">{rider.username}</div>
                    <div className="text-sm text-gray-500 mt-1">用户ID: {rider.userID}</div>
                    <div className="text-sm text-amber-700 mt-1 bg-amber-100 px-2 py-1 rounded-full inline-block">
                        角色: 骑手 (Rider)
                    </div>
                </div>
            </div>
        </motion.div>
    );

    return (
        <ClickAnimation>
        <ScrollingBackground>
            <motion.div className="w-full" variants={containerVariants} initial="hidden" animate="visible">
                <motion.div
                    className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12"
                    variants={itemVariants}
                >
                    <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="rider" className="mr-3 text-3xl">🚴‍♂️</span>
                                骑手信息管理
                            </h2>
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300"
                                    style={{ borderColor: '#a3754e', color: '#a3754e' }}
                                >
                                    返回上一页
                                </button>
                            </div>
                        </div>
                        <div className="p-6">
                            {loading ? (
                                <div className="text-center p-10">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div>
                                    <p className="text-gray-500">正在加载骑手信息...</p>
                                </div>
                            ) : error ? (
                                <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                                    <p className="text-xl">⚠️ {error}</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {riders.length === 0 ? (
                                        <div className="text-center p-8 bg-amber-50 rounded-lg">
                                            <p className="text-amber-700">暂无骑手信息</p>
                                        </div>
                                    ) : (
                                        <motion.div
                                            variants={containerVariants}
                                            initial="hidden"
                                            animate="visible"
                                        >
                                            {riders.map(renderRiderCard)}
                                        </motion.div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex justify-center mt-6 p-6 border-t" style={{ borderColor: '#e9d5c3' }}>
                            <button
                                onClick={fetchRiders}
                                className="w-full max-w-xs px-4 py-2 text-white rounded-full hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
                                style={{ backgroundColor: "#705136" }}
                                disabled={loading}
                            >
                                {loading ? '刷新中...' : '刷新列表'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
            <style>
                {`
                .cute-font-title {
                    font-family: 'STYuanti', '华文幼圆', sans-serif;
                    color: #63461f;
                }
                `}
            </style>
        </ScrollingBackground>
            </ClickAnimation>
    );
}