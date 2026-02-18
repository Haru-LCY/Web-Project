import React, { useState } from 'react';
import { motion } from 'framer-motion';
import cake01Image from '../assets/images/LoginCake/cake01.png';
import cake02Image from '../assets/images/LoginCake/cake02.png';
import cake03Image from '../assets/images/LoginCake/cake03.png';

const defaultImageList = [cake01Image, cake02Image, cake03Image];

type ClickAnimationProps = {
    duration?: number;
    size?: number;
    onClick?: (e: React.MouseEvent) => void;
    children?: React.ReactNode; // 添加 children 属性
};

const ClickAnimation: React.FC<ClickAnimationProps> = ({ duration = 0.5, size = 40, onClick, children }) => {
    const [clickCount, setClickCount] = useState(0);
    const [imageVisible, setImageVisible] = useState(false);
    const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
    const [currentImage, setCurrentImage] = useState('');

    const handleClick = (e: React.MouseEvent) => {
        if (onClick) onClick(e);

        const newCount = clickCount + 1;
        setClickCount(newCount);
        setImagePosition({ x: e.clientX, y: e.clientY });

        const imageIndex = (newCount - 1) % defaultImageList.length;
        setCurrentImage(defaultImageList[imageIndex]);
        setImageVisible(true);
        setTimeout(() => {
            setImageVisible(false);
        }, duration * 1000);
    };

    return (
        <div onClick={handleClick} style={{ height: '100%', width: '100%' }}>
            {imageVisible && (
                <motion.div
                    style={{
                        position: 'fixed',
                        left: imagePosition.x - size / 2,
                        top: imagePosition.y - size / 2,
                        zIndex: 100,
                        pointerEvents: 'none',
                    }}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{
                        opacity: [0, 1, 0],
                        scale: [0.5, 1.5, 0.8],
                        y: -50,
                    }}
                    transition={{
                        duration,
                        times: [0, 0.7, 1],
                    }}
                >
                    <img
                        src={currentImage}
                        alt="Click Animation"
                        style={{ width: `${size}px`, height: 'auto' }}
                    />
                </motion.div>
            )}
            {children}
        </div>
    );
};

export default ClickAnimation;