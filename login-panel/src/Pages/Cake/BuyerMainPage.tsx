"use client"
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserToken } from "Globals/GlobalStore";
import { AddressPagePath } from "Pages/AddressPage";
import { OrderListPagePath } from "Pages/Order/OrderListPage";
import ScrollingBackground from '../../components/ScrollingBackground';
import { UserGetCakeMessage } from 'Plugins/CakeService/APIs/UserGetCakeMessage';
import { AddCartMessage } from 'Plugins/CakeService/APIs/AddCartMessage';
import { CartPagePath } from "Pages/Cake/CartPage";
import CustomModal from '../../components/CustomModal';
import ClickAnimation from "../../components/ClickAnimation";
import ImageWithFallback from "../../@/components/image-with-fallback";
import { Search } from 'lucide-react'; // Import the Search icon
import config from 'config';
import {Cake} from "Plugins/CakeService/Objects/Cake";

export const BuyerPagePath = "/buyer-main";



type ModalState = {
    open: boolean;
    title?: string;
    content: React.ReactNode;
    onConfirm?: () => void;
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
    isSubmitting?: boolean;
};

export default function BuyerPage() {
    const [cakes, setCakes] = useState<Cake[]>([]); // Master list of all cakes
    const [filteredCakes, setFilteredCakes] = useState<Cake[]>([]); // Cakes to be displayed
    const [searchTerm, setSearchTerm] = useState(""); // Search input value
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [addingToCart, setAddingToCart] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const [modal, setModal] = useState<ModalState>({ open: false, content: '' });
    const navigate = useNavigate();
    const userToken = useUserToken();

    const showAlert = (content: React.ReactNode, title = '提示') => {
        setModal({
            open: true,
            title,
            content: typeof content === 'string' ? <span>{content}</span> : content,
            onConfirm: () => setModal(m => ({ ...m, open: false })),
            showCancel: false
        });
    };

    const fetchAvailableCakes = () => {
        setLoading(true);
        setError(null);

        new UserGetCakeMessage(userToken).send(
            (response: string) => {
                try {
                    const parsedCakes = JSON.parse(response) as Cake[];
                    const availableCakes = parsedCakes.filter(cake => cake.inventory > 0);
                    setCakes(availableCakes);
                    setFilteredCakes(availableCakes); // Initially, filtered list is the full list

                    if (availableCakes.length === 0) {
                        setError('目前没有可购买的商品。');
                    }
                } catch (e) {
                    setCakes([]);
                    setFilteredCakes([]);
                    setError('暂无商品或数据格式错误');
                }
                setLoading(false);
            },
            (err: any) => {
                setError(err.message || '获取商品列表失败');
                setLoading(false);
            }
        );
    };

    useEffect(() => {
        if (!userToken) {
            setError("请先登录！");
            setLoading(false);
            return;
        }
        fetchAvailableCakes();
    }, [userToken]);

    // Effect for filtering cakes based on search term
    useEffect(() => {
        const filtered = cakes.filter(
            (cake) =>
                cake.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cake.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredCakes(filtered);
    }, [searchTerm, cakes]);


    const handleAddToCart = (productID: string) => {
        if (!userToken) {
            showAlert('请先登录后再将商品加入购物车。');
            return;
        }
        setAddingToCart(productID);
        new AddCartMessage(userToken, productID).send(
            (response: string) => {
                if (response === "添加成功") {
                    setToastMessage('成功加入购物车！');
                } else {
                    showAlert(response);
                }
                setAddingToCart(null);
            },
            (err: any) => {
                const errorMessage = err.message || '网络连接错误，请稍后再试。';
                showAlert(errorMessage);
                setAddingToCart(null);
            }
        );
    };

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <style>
                    {`
                    @keyframes fadeIn {
                      from { opacity: 0; }
                      to { opacity: 1; }
                    }
                    .animate-fade-in {
                      animation: fadeIn 0.3s ease-out forwards;
                    }
                    .cute-font-title {
                      font-family: 'STYuanti', '华文幼圆', sans-serif;
                      color: #63461f;
                    }
                    .custom-search-input {
                        border-radius: 9999px;
                        border: 2px solid #dcdcdc;
                        padding-left: 2.75rem; /* Space for the icon */
                        transition: all 0.3s ease;
                    }
                    .custom-search-input:focus {
                        border-color: #a3754e;
                        box-shadow: 0 0 0 3px rgba(163, 117, 78, 0.2);
                        outline: none;
                    }
                  `}
                </style>
                <div className="max-w-6xl mx-auto p-6 mt-10">
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <h1 className="text-6xl font-bold cute-font-title flex items-center self-end">
                            <span role="img" aria-label="cake" className="mr-3 text-6xl">🎂</span>
                            美味蛋糕选购
                        </h1>
                        <div className="flex flex-col items-end gap-3">
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => navigate(CartPagePath)}
                                    className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300 flex items-center"
                                    style={{ backgroundColor: '#a3754e' }}
                                >
                                    <span className="mr-1">🛒</span> 购物车
                                </button>
                                <button
                                    onClick={() => navigate(OrderListPagePath)}
                                    className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300 flex items-center"
                                    style={{ backgroundColor: '#a3754e' }}
                                >
                                    我的订单
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Search and Refresh Section */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
                        <div className="relative flex-grow w-full sm:w-auto">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="搜索美味蛋糕..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full h-12 text-lg custom-search-input"
                            />
                        </div>
                        <button
                            onClick={fetchAvailableCakes}
                            className="px-6 py-2 h-12 text-white rounded-full hover:opacity-90 transition duration-300 shadow-md disabled:bg-gray-400 flex-shrink-0"
                            style={{ backgroundColor: '#8a683b' }}
                            disabled={loading}
                        >
                            <span className="mr-2">{loading ? '⏳' : '🔄'}</span>
                            {loading ? '加载中' : '刷新'}
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center p-10">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-600 mb-2"></div>
                            <p className="text-gray-500">正在加载美味蛋糕...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                            <p className="text-xl">⚠️ {error}</p>
                        </div>
                    ) : filteredCakes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCakes.map(cake => (
                                <div key={cake.productID} className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 border border-gray-100">
                                    <ImageWithFallback
                                        src={config.IP + config.cake + cake.productID}
                                    />
                                    <div className="p-6">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-xl mb-2 text-gray-900">{cake.name}</h3>
                                            <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">
                                                库存: {cake.inventory}
                                            </span>
                                        </div>
                                        <p className="text-gray-600 text-sm mb-4 h-12 overflow-hidden">{cake.description}</p>
                                        <div className="mb-4">
                                            <p className="text-2xl text-amber-600 font-bold">¥{cake.price.toFixed(2)}</p>
                                        </div>
                                        <button
                                            onClick={() => handleAddToCart(cake.productID)}
                                            disabled={addingToCart === cake.productID || cake.inventory === 0}
                                            className="w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold rounded-lg hover:from-amber-600 hover:to-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 transform hover:-translate-y-1"
                                            style={{ background: '#a3754e', backgroundImage: 'none' }}
                                        >
                                            {addingToCart === cake.productID ?
                                                <span className="flex items-center justify-center"><span className="animate-pulse mr-2">●</span> 添加中...</span> :
                                                <span className="flex items-center justify-center"><span className="mr-2">+</span> 加入购物车</span>
                                            }
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-amber-50 rounded-xl border border-amber-100">
                            <div className="text-amber-700 text-2xl mb-3 cute-font-title">
                                {searchTerm ? "没有找到相关的蛋糕" : "当前没有可售的商品"}
                            </div>
                            <p className="text-gray-500">
                                {searchTerm ? "不妨换个关键词试试？" : "请稍后再来看看吧！"}
                            </p>
                        </div>
                    )}
                    <footer className="mt-16 text-center text-gray-500 text-sm border-t pt-6">
                        <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                    </footer>
                </div>
                {toastMessage && (
                    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30 animate-fade-in">
                        <div className="bg-white rounded-xl shadow-xl border-2 px-8 py-6 flex items-center"
                             style={{ borderColor: '#a3754e', maxWidth: '450px' }}>
                            <span className="text-4xl mr-4" role="img" aria-label="success">🍰</span>
                            <p className="text-gray-800 text-lg font-medium">{toastMessage}</p>
                            <button
                                onClick={() => setToastMessage(null)}
                                className="ml-6 text-gray-500 hover:text-gray-700 text-xl font-bold"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}
                <CustomModal
                    isOpen={modal.open}
                    title={modal.title}
                    content={modal.content}
                    onClose={() => setModal(m => ({ ...m, open: false }))}
                    onConfirm={modal.onConfirm}
                    showCancel={modal.showCancel}
                    confirmText={modal.confirmText}
                    cancelText={modal.cancelText}
                    isSubmitting={modal.isSubmitting}
                />
            </ScrollingBackground>
        </ClickAnimation>
    );
}