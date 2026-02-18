import React, { useEffect, useState } from 'react';
import RegBG from '../assets/images/RegBG.png';

const ScrollingBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [bgImageHeight, setBgImageHeight] = useState(0);

    useEffect(() => {
        const img = new window.Image();
        img.src = RegBG;
        img.onload = () => setBgImageHeight(img.height);
    }, []);

    const scrollAnimation = `
        @keyframes scroll {
            from { background-position: 0 0; }
            to { background-position: 0 -${bgImageHeight}px; }
        }
    `;

    return (
        <div style={{ position: 'relative', minHeight: '100vh', backgroundColor: '#f5ede6'}}>
            {bgImageHeight > 0 && <style>{scrollAnimation}</style>}
            <div
                style={{
                    position: 'fixed', // 关键：固定背景
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100vw',
                    height: '100vh',
                    backgroundImage: `url(${RegBG})`,
                    backgroundRepeat: 'repeat-y',
                    backgroundSize: '100% auto',
                    animation: bgImageHeight > 0 ? 'scroll 80s linear infinite' : 'none',
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />
            <div
                className="relative z-10"
                style={{
                    height: '100vh', // 让内容区撑满视口
                    overflowY: 'auto', // 内容可滚动
                }}
            >
                {children}
            </div>
        </div>
    );
};

export default ScrollingBackground;