import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes, Outlet } from 'react-router-dom';

// 导入所有页面组件及其路径
import LoginPage, { loginPagePath } from 'Pages/User/LoginPage';
import RegisterPage, { registerPagePath } from 'Pages/User/RegisterPage';
import RegisterSuccessPage, { registerSuccessPagePath } from 'Pages/User/RegisterSuccessPage';
import CakeInventoryManagement, { InventoryManagementPagePath } from 'Pages/Cake/InventoryPage';
import AddressPage, { AddressPagePath } from 'Pages/AddressPage';
import BuyerPage, { BuyerPagePath } from 'Pages/Cake/BuyerMainPage';
import CartPage, { CartPagePath } from 'Pages/Cake/CartPage';
import OrderListPage, { OrderListPagePath } from 'Pages/Order/OrderListPage';
import StoreMainPage, { StoreMainPagePath } from 'Pages/Order/StoreMainPage';
import MRegisterPage, { mregisterPagePath } from 'Pages/User/MRegisterPage';
import RiderMainPage, { RiderMainPagePath } from 'Pages/Order/RiderMainPage';
import LoginSuccessPageA, { LoginSuccessPagePathA } from 'Pages/User/LoginSuccessPage/LoginSuccessPageA';
import LoginSuccessPageB, { LoginSuccessPagePathB } from 'Pages/User/LoginSuccessPage/LoginSuccessPageB';
import LoginSuccessPageC, { LoginSuccessPagePathC } from 'Pages/User/LoginSuccessPage/LoginSuccessPageC';
import LoginSuccessPageD, { LoginSuccessPagePathD } from 'Pages/User/LoginSuccessPage/LoginSuccessPageD';
import UserHome, { UserHomePagePath } from 'Pages/User/LoginSuccessPage/UserHome';
import RegionMapSelector, {AppPagePath} from "Pages/App";
import RiderManagementPage, {RiderManagementPagePath} from "Pages/User/RiderManagePage";
import WalletPage, {WalletPagePath} from "Pages/Wallet/UserWalletPage";
import { Toaster } from "@/components/ui/sonner"

// 导入全局状态管理函数
import { getUserToken, setUserToken } from 'Globals/GlobalStore';
import StoreWalletPage ,{StoreWalletPagePath} from "Pages/Wallet/StoreWalletPage";
import RiderWalletPage ,{RiderWalletPagePath} from "Pages/Wallet/RiderWalletPage";

// 导入 CSS
import '../public/output.css';
import './index.css';

// 导入用户头像菜单组件
import UserAvatarMenu from './components/UserAvatarMenu';
import Page from "Pages/page";
import ShellUserProfile from "./components/ShellUserInfo";
import DemoPage from "Pages/demo-page";

// 将 getUserToken 和 setUserToken 挂载到 window 对象上
;(window as any).getUserToken = getUserToken;
;(window as any).setUserToken = setUserToken;

// 创建布局组件
const MainLayout = () => {
    return (
        <div className="min-h-screen flex flex-col">
            {/* 顶部导航栏 */}
            <header className="fixed top-0 left-0 right-0 h-16 yw_header shadow-sm z-40 flex items-center justify-between px-6">
                <div className="flex items-center">
                    {/* 您的logo或品牌名称 */}
                    <div className="flex items-center text-xl font-bold">
                        🎂O-CAKE 家门口的烘培坊
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    {/* 其他导航项... */}
                    <UserAvatarMenu />
                </div>
            </header>

            {/* 主要内容区 - 使用Outlet显示子路由 */}
            <main className="pt-16 flex-grow">
                <Outlet />
            </main>
        </div>
    );
};

const Layout = () => {
    return (
        <HashRouter>

            <Routes>
                {/* 使用布局的路由 */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<LoginPage />} />
                    <Route path={registerPagePath} element={<RegisterPage />} />
                    <Route path={mregisterPagePath} element={<MRegisterPage />} />
                    <Route path={loginPagePath} element={<LoginPage />} />
                    <Route path={AddressPagePath} element={<AddressPage />} />
                    <Route path={registerSuccessPagePath} element={<RegisterSuccessPage />} />
                    <Route path={InventoryManagementPagePath} element={<CakeInventoryManagement />} />
                    <Route path={BuyerPagePath} element={<BuyerPage />} />
                    <Route path={CartPagePath} element={<CartPage />} />
                    <Route path={OrderListPagePath} element={<OrderListPage />} />
                    <Route path={StoreMainPagePath} element={<StoreMainPage />} />
                    <Route path={RiderMainPagePath} element={<RiderMainPage />} />
                    <Route path={LoginSuccessPagePathA} element={<LoginSuccessPageA />} />
                    <Route path={LoginSuccessPagePathB} element={<LoginSuccessPageB />} />
                    <Route path={LoginSuccessPagePathC} element={<LoginSuccessPageC />} />
                    <Route path={LoginSuccessPagePathD} element={<LoginSuccessPageD />} />
                    <Route path={UserHomePagePath} element={<UserHome />} />
                    <Route path={AppPagePath} element={<RegionMapSelector />} />
                    <Route path={RiderManagementPagePath} element={<RiderManagementPage />} />
                    <Route path={WalletPagePath} element={<WalletPage />} />
                    <Route path={"/pages"} element={<ShellUserProfile />} />
                    <Route path={"/demo"} element={<Page />} />
                    <Route path={StoreWalletPagePath} element={<StoreWalletPage/>} />
                    <Route path={RiderWalletPagePath} element={<RiderWalletPage/>} />
                </Route>
            </Routes>
            <Toaster position="top-center" richColors />
        </HashRouter>
    );
};

// 使用 createRoot 进行渲染
const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<Layout />);
} else {
    console.error('Root element with ID "root" not found in the document.');
}