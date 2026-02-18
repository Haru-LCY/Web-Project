import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getUserToken } from "Globals/GlobalStore";
import { DeleteContactAddressMessage } from 'Plugins/UserService/APIs/DeleteContactAddressMessage';
import { GetContactAddressesMessage } from 'Plugins/UserService/APIs/GetContactAddressesMessage';
import { AddressRegion} from 'Plugins/UserService/Objects/AddressRegion';

// Asset & Component Imports
import ScrollingBackground from '../components/ScrollingBackground';
import ClickAnimation from '../components/ClickAnimation';
import {Address} from "Plugins/UserService/Objects/Address";
import {AddressModal} from "../components/AddAddress";
export const AddressPagePath = "/address";

/**
 * The main page for address management.
 */
export default function AddressPage() {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [locationMarker, setLocationMarker] = useState({visible: false, top: '0', left: '0'});
    const navigate = useNavigate();
    const userToken = getUserToken();

    const fetchAddresses = () => {
        setLoading(true);
        new GetContactAddressesMessage(userToken).send(
            (info: string) => {
                try {
                    const parsedAddresses: Address[] = JSON.parse(info);
                    setAddresses(parsedAddresses);
                    setError(null);
                } catch (e) {
                    setAddresses([]);
                    setError('暂无地址或数据格式错误');
                }
                setLoading(false);
            },
            (err: any) => {
                setError(err.message || '获取地址列表失败');
                setLoading(false);
            }
        );
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleDelete = (id: string) => {
        if (window.confirm('您确定要删除这个地址吗？')) {
            new DeleteContactAddressMessage(userToken, id).send(
                () => fetchAddresses(), // Refresh list on success
                (err) => {
                    setError(err.message || '删除失败')
                }
            );
        }
    };

    const handleAddressClick = (addr: Address) => {
        let markerStyle = {visible: false, top: '0', left: '0'};

        if (addr.region === AddressRegion.regionA) {
            markerStyle = {visible: true, top: '33.33%', left: '25%'};
        } else if (addr.region === AddressRegion.regionB) {
            markerStyle = {visible: true, top: '25%', left: '60%'};
        } else if (addr.region === AddressRegion.regionC) {
            markerStyle = {visible: true, top: '66.67%', left: '65%'};
        }

        if (markerStyle.visible) {
            setLocationMarker(markerStyle);
            setTimeout(() => {
                setLocationMarker({visible: false, top: '0', left: '0'});
            }, 500); // Marker disappears after 0.5s
        }
    };

    const handleOpenEditModal = (address: Address) => {
        setEditingAddress(address);
        setIsModalOpen(true);
    };

    const handleOpenAddModal = () => {
        setEditingAddress(null); // Ensure no initial data for 'add' mode
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingAddress(null);
    };

    const containerVariants = {
        hidden: {opacity: 0},
        visible: {opacity: 1, transition: {staggerChildren: 0.2}},
    };

    const itemVariants = {
        hidden: {y: 20, opacity: 0},
        visible: {y: 0, opacity: 1, transition: {duration: 0.5}},
    };

    return (
        <ClickAnimation>
        <ScrollingBackground>
            <motion.div className="w-full" variants={containerVariants} initial="hidden" animate="visible">
                {/* 地址信息区 */}
                <motion.div
                    className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12"
                    variants={itemVariants}
                >
                    <div className="max-w-6xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="location" className="mr-3 text-3xl">📍</span>
                                常用/历史地址
                            </h2>

                            <div className="flex space-x-4">
                                <button
                                    onClick={handleOpenAddModal}
                                    className="px-4 py-2 text-white rounded-full hover:opacity-90 transition duration-300 flex items-center"
                                    style={{ backgroundColor: '#a3754e' }}
                                >
                                    <span className="mr-1">+</span> 新增地址
                                </button>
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
                                    <p className="text-gray-500">正在加载地址信息...</p>
                                </div>
                            ) : error ? (
                                <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg shadow-inner border border-red-100">
                                    <p className="text-xl">⚠️ {error}</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {addresses.length === 0 ? (
                                        <div className="text-center p-8 bg-amber-50 rounded-lg">
                                            <p className="text-amber-700">您还没有添加任何地址</p>
                                        </div>
                                    ) : (
                                        addresses.map((addr) => (
                                            <div
                                                key={addr.addressID}
                                                onClick={() => handleAddressClick(addr)}
                                                className="rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] cursor-pointer"
                                                style={{ backgroundColor: '#fff3e3' }}
                                            >
                                                <div className="p-5 flex justify-between items-center">
                                                    <div className="flex items-start">
                                                        <span className="text-3xl mr-4" role="img" aria-label="location">🏠</span>
                                                        <div>
                                                            <div className="font-medium text-gray-800 text-lg">{addr.detail}</div>
                                                            <div className="text-sm text-amber-700 mt-1 bg-amber-100 px-2 py-1 rounded-full inline-block">
                                                                {addr.region}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex space-x-3">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenEditModal(addr);
                                                            }}
                                                            className="px-3 py-1 text-white rounded-md transition-colors duration-200 hover:opacity-90"
                                                            style={{ backgroundColor: '#dbb563' }}
                                                        >
                                                            编辑
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDelete(addr.addressID);
                                                            }}
                                                            className="px-3 py-1 text-white rounded-md transition-colors duration-200 hover:opacity-90"
                                                            style={{ backgroundColor: '#a14545' }}
                                                        >
                                                            删除
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="mt-4 p-6 text-center text-gray-500 text-sm border-t" style={{ borderColor: '#e9d5c3' }}>
                            <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {isModalOpen && (
                <AddressModal
                    mode={editingAddress ? 'edit' : 'add'}
                    initialData={editingAddress || undefined}
                    onClose={closeModal}
                    onSave={fetchAddresses}
                />
            )}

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