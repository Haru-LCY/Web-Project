import React from 'react';
import { motion } from 'framer-motion';
import balloonImage from '../assets/images/LoginCake/balloon.png';

type BalloonProps = {
    style?: React.CSSProperties;
    className?: string;
};

const Balloon = ({ style, className }: BalloonProps) => (
    <motion.img
        src={balloonImage}
        alt="Balloon"
        className={className}
        style={{
            position: 'absolute',
            bottom: '0px',
            right: '-50px',
            width: '100px',
            height: 'auto',
            zIndex: 10,
            transformOrigin: 'bottom center',
            ...style,
        }}
        animate={{
            rotate: [-5, 5, -5],
            y: [0, -10, 0],
        }}
        transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
        }}
    />
);

export default Balloon;