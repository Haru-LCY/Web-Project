"use client"
import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import CakeCard from "@/components/cake-card"
import EditCakeDialog from "@/components/edit-cake-dialog"
import AddCakeDialog from "@/components/add-cake-dialog"
import InventoryDialog from "@/components/inventory-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Plus, Search, RefreshCw, ArrowLeft } from "lucide-react"
import { Cake } from "Plugins/CakeService/Objects/Cake"
import { GetCakeInfoMessage } from "Plugins/CakeService/APIs/GetCakeInfoMessage"
import { DeleteCakeMessage } from "Plugins/CakeService/APIs/DeleteCakeMessage"
import { useUserToken } from "Globals/GlobalStore"
import ScrollingBackground from "../../components/ScrollingBackground"
import ClickAnimation from "../../components/ClickAnimation"
import CustomModal from "../../components/CustomModal"
export const InventoryManagementPagePath = "/inventory";
export default function CakeInventoryManagement() {
    const [cakes, setCakes] = useState<Cake[]>([])
    const [filteredCakes, setFilteredCakes] = useState<Cake[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const userToken = useUserToken()
    const navigate = useNavigate()

    // Dialog states
    const [editingCake, setEditingCake] = useState<Cake | null>(null)
    const [inventoryCake, setInventoryCake] = useState<Cake | null>(null)
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

    const [Ticker, setTicker] = useState<number>(0)
    const brute_refresh = () => {
        setTicker(Ticker + 1)
    }

    const [modalState, setModalState] = useState<{
        isOpen: boolean
        title: string
        content: React.ReactNode
        onConfirm?: () => void
    }>({
        isOpen: false,
        title: "",
        content: null,
    })

    const showModal = (title: string, content: React.ReactNode, onConfirm?: () => void) => {
        setModalState({
            isOpen: true,
            title,
            content,
            onConfirm,
        })
    }

    const closeModal = () => {
        setModalState({
            isOpen: false,
            title: "",
            content: null,
        })
    }

    const loadCakes = async () => {
        setIsLoading(true)

        new GetCakeInfoMessage(userToken).send(
            (info: string) => {
                const cakeList: Cake[] = JSON.parse(info)
                setCakes(cakeList)
                setFilteredCakes(cakeList)
            },
            () => {
                toast.error("加载失败", {
                    description: "无法加载蛋糕列表",
                })
            }
        )
        setIsLoading(false)
    }

    useEffect(() => {
        loadCakes()
    }, [])

    useEffect(() => {
        const filtered = cakes.filter(
            (cake) =>
                cake.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cake.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cake.productID.includes(searchTerm)
        )
        setFilteredCakes(filtered)
    }, [searchTerm, cakes])

    const handleDelete = async (productID: string) => {
        showModal(
            "删除确认",
            <p>确定要删除这个蛋糕吗？</p>,
            () => {
                closeModal()
                new DeleteCakeMessage(userToken, productID).send(
                    () => {
                        toast("删除成功")
                        loadCakes()
                    },
                    () => {
                        toast.error("删除失败", {
                            description: "请稍后重试",
                        })
                    }
                )
            }
        )
    }

    const handleDialogSuccess = () => {
        loadCakes()
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-transparent flex items-center justify-center">
                <div className="text-center">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-gray-600">加载中...</p>
                </div>
            </div>
        )
    }

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <style>
                    {`
                    .cute-font-title {
                        font-family: 'STYuanti', '华文幼圆', sans-serif;
                        color: #63461f;
                    }
                    .custom-btn {
                        background-color: #a3754e;
                        color: white;
                        border-radius: 9999px;
                        transition: all 0.3s ease;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    }
                    .custom-btn:hover {
                        opacity: 0.9;
                        transform: translateY(-2px);
                    }
                    .custom-input {
                        border-radius: 9999px;
                        border-color: #dcdcdc;
                        padding-left: 2.5rem;
                    }
                    .custom-input:focus {
                        border-color: #a3754e;
                        box-shadow: 0 0 0 2px rgba(163, 117, 78, 0.2);
                    }
                    `}
                </style>
                {/* Header */}
                <div className="bg-transparent shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-[#63461f]">
                                    蛋糕库存管理
                                </h1>
                                <p className="text-gray-600 mt-1">管理您的蛋糕产品和库存</p>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Button
                                    onClick={() => navigate(-1)}
                                    className="custom-btn px-5 py-2 flex items-center"
                                    variant="outline"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    返回
                                </Button>
                                <Button
                                    onClick={() => setIsAddDialogOpen(true)}
                                    className="bg-[#8f6832] hover:bg-[#6c4f27] text-white rounded-full px-5 py-2"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    添加蛋糕
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={brute_refresh}
                                    className="bg-[#faeede] hover:bg-[#e9ded3] text-gray-800 rounded-full px-5 py-2"
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    刷新
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Stats */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                placeholder="搜索蛋糕名称、描述或ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>
                                总计: <strong>{cakes.length}</strong> 个蛋糕
                            </span>
                            <span>
                                显示: <strong>{filteredCakes.length}</strong> 个结果
                            </span>
                        </div>
                    </div>

                    {/* Cake Grid */}
                    {filteredCakes.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-lg mb-2">{searchTerm ? "没有找到匹配的蛋糕" : "暂无蛋糕数据"}</div>
                            <p className="text-gray-500">{searchTerm ? "尝试调整搜索条件" : "点击上方按钮添加第一个蛋糕"}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredCakes.map((cake) => (
                                <CakeCard
                                    key={`${cake.productID}-${Ticker}`}
                                    cake={cake}
                                    onEdit={setEditingCake}
                                    onDelete={handleDelete}
                                    onUpdateInventory={setInventoryCake}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Dialogs */}
                <EditCakeDialog
                    cake={editingCake}
                    isOpen={!!editingCake}
                    onClose={() => setEditingCake(null)}
                    onSuccess={handleDialogSuccess}
                    userToken={userToken}
                />

                <AddCakeDialog
                    isOpen={isAddDialogOpen}
                    onClose={() => setIsAddDialogOpen(false)}
                    onSuccess={handleDialogSuccess}
                    userToken={userToken}
                />

                <InventoryDialog
                    cake={inventoryCake}
                    isOpen={!!inventoryCake}
                    onClose={() => setInventoryCake(null)}
                    onSuccess={handleDialogSuccess}
                    userToken={userToken}
                />

                {/* Custom Modal */}
                <CustomModal
                    isOpen={modalState.isOpen}
                    title={modalState.title}
                    content={modalState.content}
                    onClose={closeModal}
                    onConfirm={modalState.onConfirm}
                    confirmText="确定"
                    cancelText="取消"
                    showCancel={!!modalState.onConfirm}
                />

                <footer className="mt-16 text-center text-gray-500 text-sm border-t pt-6 pb-6">
                    <p>© O-CAKE 管理后台</p>
                </footer>
            </ScrollingBackground>
        </ClickAnimation>
    )
}