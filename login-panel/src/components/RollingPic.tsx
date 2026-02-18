import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import cake1 from '../assets/images/Home/cake1.png';
import cake2 from '../assets/images/Home/cake2.png';
import cake3 from '../assets/images/Home/cake3.png';
import cake4 from '../assets/images/Home/cake4.png';
import cake5 from '../assets/images/Home/cake5.png';

import { Swiper as SwiperClass } from 'swiper';

const RollingPic: React.FC = () => {
    const images = [cake1, cake2, cake3, cake4, cake5];
    const swiperRef = React.useRef<SwiperClass | null>(null);

    return (
        <div className="w-full h-[600px]">
            <Swiper
                modules={[Autoplay, Navigation, Pagination]}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                navigation
                pagination={{ clickable: true }}
                loop
                className="h-full"
                style={{
                    '--swiper-navigation-color': '#d3d3d3',
                    '--swiper-pagination-color': '#d3d3d3',
                } as React.CSSProperties}
                onSwiper={(swiper: SwiperClass) => (swiperRef.current = swiper)}
            >
                {images.map((image, index) => (
                    <SwiperSlide key={index}>
                        <div className="flex justify-center items-center h-full">
                            <img
                                src={image}
                                alt={`Cake ${index + 1}`}
                                className="h-auto max-h-full w-auto object-contain transition-shadow duration-300"
                                onMouseOver={(e) => {
                                    swiperRef.current?.autoplay.stop(); // 停止自动播放
                                    e.currentTarget.style.boxShadow =
                                        '0 4px 15px rgba(0, 0, 0, 0.3)'; // 鼠标悬停时添加阴影
                                }}
                                onMouseOut={(e) => {
                                    swiperRef.current?.autoplay.start(); // 恢复自动播放
                                    e.currentTarget.style.boxShadow =
                                        '0 0 0 rgba(0, 0, 0, 0)'; // 鼠标移开时移除阴影
                                }}
                            />
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default RollingPic;