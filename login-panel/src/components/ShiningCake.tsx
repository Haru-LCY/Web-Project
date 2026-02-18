import React from 'react';
import styled, { keyframes } from 'styled-components';
import cake1 from '../assets/images/Animationcake/cake1.png';
import cake2 from '../assets/images/Animationcake/cake2.png';
import cake3 from '../assets/images/Animationcake/cake3.png';
import cake4 from '../assets/images/Animationcake/cake4.png';
import cake5 from '../assets/images/Animationcake/cake5.png';
import cake6 from '../assets/images/Animationcake/cake6.png';
import cake7 from '../assets/images/Animationcake/cake7.png';
import cake8 from '../assets/images/Animationcake/cake8.png';
import cake9 from '../assets/images/Animationcake/cake9.png';
import cake10 from '../assets/images/Animationcake/cake10.png';
import cake11 from '../assets/images/Animationcake/cake11.png';
import cake12 from '../assets/images/Animationcake/cake12.png';

const cakes = [
    cake1, cake2, cake3, cake4, cake5, cake6, cake7, cake8, cake9, cake10, cake11, cake12
];

const flashAnimation = keyframes`
    0%, 20% {
        opacity: 0;
        visibility: hidden;
    }
    10% {
        opacity: 1;
        visibility: visible;
    }
`;

const CakeImage = styled.img<{
    delay: number;
    position: { top: string; left: string };
    width: string;
    duration: number;
}>`
    position: absolute;
    width: ${({ width }) => width};
    height: auto;
    top: ${({ position }) => position.top};
    left: ${({ position }) => position.left};
    transform: translate(-50%, -50%);
    opacity: 0;
    visibility: hidden;
    animation: ${flashAnimation} ${({ duration }) => duration}s ease-in-out ${({ delay }) => delay}s infinite;
`;

const ShiningCakeContainer = styled.div`
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
`;

const ShiningCake: React.FC<{
    children: React.ReactNode;
    cakeWidth: string;
    flashDuration: number;
    flashInterval: number;
}> = ({ children, cakeWidth, flashDuration, flashInterval }) => {
    const positions = [
        { top: '10%', left: '20%' },
        { top: '15%', left: '50%' },
        { top: '70%', left: '90%' },
        { top: '20%', left: '80%' },
        { top: '40%', left: '10%' },
        { top: '50%', left: '30%' },
        { top: '60%', left: '70%' },
        { top: '80%', left: '40%' },
        { top: '85%', left: '60%' },
        { top: '90%', left: '20%' },
        { top: '45%', left: '50%' },
        { top: '28%', left: '80%' },
    ];

    const totalDuration = flashInterval * cakes.length;

    return (
        <ShiningCakeContainer>
            {cakes.map((cake, index) => (
                <CakeImage
                    key={index}
                    src={cake}
                    alt={`cake-${index + 1}`}
                    delay={index * flashInterval}
                    position={positions[index]}
                    width={cakeWidth}
                    duration={totalDuration}
                />
            ))}
            <div className="relative z-10">{children}</div>
        </ShiningCakeContainer>
    );
};

export default ShiningCake;