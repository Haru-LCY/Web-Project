import React from 'react';
import { useNavigate } from 'react-router-dom';
import ScrollingBackground from '../../../components/ScrollingBackground';
import RollingPic from "../../../components/RollingPic";
import { BuyerPagePath } from '../../Cake/BuyerMainPage';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ClickAnimation from '../../../components/ClickAnimation';

// 导入资源
import logoImage from '../../../assets/images/LOGO.png';

export const UserHomePagePath = '/user-home';

const UserHome: React.FC = () => {
    const navigate = useNavigate();

    const navigateToBuyerPage = () => {
        navigate(BuyerPagePath);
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

            @keyframes slide {
                0% {
                    transform: translateX(-100%);
                }
                100% {
                    transform: translateX(100%);
                }
            }

            .animate-slide {
                animation: slide 2s linear infinite;
            }
            `}
                </style>
                <div className="w-full h-auto space-y-0">
                    {/* 第一行：LOGO和按钮在右，轮播图在左 */}
                    <div className="flex items-center justify-between">
                        {/* 左侧 轮播图 */}
                        <div className="flex flex-col items-center space-y-0 mx-auto mt-0">
                            <div
                                className="w-[700px] h-[620px] p-4 rounded-lg"
                                style={{
                                    backgroundColor: 'rgba(245, 237, 230, 0.8)',
                                    borderRadius: '6px',
                                }}
                            >
                                <RollingPic />
                            </div>
                        </div>

                        {/* 右侧 LOGO和按钮 */}
                        <div className="w-1/2 h-full flex flex-col items-center justify-center bg-transparent">
                            <img src={logoImage} alt="LOGO" className="w-2/3 mb-16" />
                            <button
                                onClick={navigateToBuyerPage}
                                className="px-10 py-6 bg-[#6b4d33] text-white text-3xl rounded-full hover:bg-[#8b5e3c] transition-colors shadow-md hover:shadow-lg relative overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/0 opacity-50 animate-slide" style={{ zIndex: 1 }}></span>
                                <span className="relative z-10">进入商城</span>
                            </button>
                        </div>
                    </div>

                    {/* 新增两行内容 */}
                    <div className="mt-24 space-y-8 px-8">
                        {/* 第一行：品牌故事 */}
                        <div className="w-full bg-[#f2eae4] rounded-lg p-8 flex items-center relative group border border-[#f5e6da] h-[240px] transition-transform duration-300 ease-in-out hover:shadow-2xl hover:scale-105">
                            <span className="w-1/2 text-4xl font-semibold text-[#4a2d17] flex justify-center">品牌故事</span>
                            <span className="absolute right-4 w-[calc(50%-32px)] text-xl font-semibold text-[#a19287] opacity-0 group-hover:opacity-100 transition-opacity leading-relaxed pr-4">2015 年，O-CAKE 在对美味与健康的追求中诞生。我们坚持使用零添加原材料，从优质面粉到新鲜奶油，从天然香料到时令果蔬，每一份原料都精心挑选，只为呈现最纯粹的蛋糕风味。<br />在 O-CAKE，我们相信简单而纯粹的食材，能带来最震撼的味觉享受。每一款蛋糕都凝聚着我们对品质的执着与热爱，希望这份初心，能在您品尝的瞬间，化作满满的幸福与感动，让 O-CAKE 成为您生活中甜蜜时刻的见证者。</span>
                        </div>

                        {/* 第二行：产品介绍 */}
                        <div className="w-full bg-[#f2eae4] rounded-lg p-8 flex items-center relative group border border-[#f5e6da] h-[260px] transition-transform duration-300 ease-in-out hover:shadow-2xl hover:scale-105">
                            <span className="absolute left-4 w-[calc(50%-32px)] text-xl font-semibold text-[#a19287] opacity-0 group-hover:opacity-100 transition-opacity leading-relaxed pl-4">O-CAKE 的蛋糕，每一款都是匠心之作。我们严选全球优质原料，从北美黄金小麦粉，到新西兰天然牧场奶油，搭配时令鲜果与有机鸡蛋，绝不添加任何人工香精、色素与防腐剂。<br />
    烘焙过程遵循传统工艺，每一道工序都由经验丰富的师傅亲手完成，精准控温与细致翻拌，让蛋糕层次分明、口感细腻。无论是松软绵密的生日蛋糕，还是清新爽滑的慕斯系列，都能带给您纯正而持久的幸福滋味，让您在每一口中，都能品味到我们对品质的坚守与热爱。</span>
                            <span className="w-1/2 text-4xl font-semibold text-[#4a2d17] flex justify-center ml-auto">产品介绍</span>
                        </div>
                    </div>
                </div>

                {/* 底部信息 */}
                <footer className="mt-16 text-center text-gray-500 text-sm border-t pt-6">
                    <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                    <p>联系我们：📞12345678910 📧12345@163.com</p>
                </footer>
            </ScrollingBackground>
        </ClickAnimation>
    );
};

export default UserHome;
