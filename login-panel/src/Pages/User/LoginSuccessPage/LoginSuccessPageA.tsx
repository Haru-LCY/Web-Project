import { useNavigate } from 'react-router-dom';
import React, { useEffect, useRef } from 'react';
import Doll from '../../../assets/images/Doll.png';
import Firework from '../../../assets/images/AnimationCake/Firework.png'
import Fire1 from '../../../assets/images/AnimationCake/Fire1.png'
import Fire2 from '../../../assets/images/AnimationCake/Fire2.png';

import './LoginSuccessPage.css';
import { LoginSuccessPagePathB } from "Pages/User/LoginSuccessPage/LoginSuccessPageB";
import { UserHomePagePath } from "Pages/User/LoginSuccessPage/UserHome";
import ScrollingBackground from '../../../components/ScrollingBackground';

export const LoginSuccessPagePathA = '/login-success-a';

const LoginSuccessPageA: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(LoginSuccessPagePathB);
        }, 2700);
        return () => clearTimeout(timer);
    }, [history]);

    const handleSkip = () => {
        navigate(UserHomePagePath);
    };

    // canvas 烟花动画
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationId: number;
        let particles: any[] = [];

        function randomColor() {
            const colors = ['#FFD700', '#FF69B4', '#00BFFF', '#ADFF2F', '#FF4500'];
            return colors[Math.floor(Math.random() * colors.length)];
        }

        function createFirework() {
            const x = canvas.width * 0.5 * Math.random();
            const y = Math.random() * canvas.height * 0.5;
            const count = 20 + Math.random() * 20;
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 * i) / count;
                const speed = 2 + Math.random() * 2;
                particles.push({
                    x, y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    alpha: 1,
                    color: randomColor(),
                });
            }
        }

        function draw() {
            if (!ctx) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p) => {
                ctx.globalAlpha = p.alpha;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            });
            ctx.globalAlpha = 1;
        }

        function update() {
            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.04;
                p.alpha -= 0.012;
            });
            particles = particles.filter((p) => p.alpha > 0);
        }

        function loop() {
            if (Math.random() < 0.04) createFirework();
            update();
            draw();
            animationId = requestAnimationFrame(loop);
        }

        function resize() {
            if (!canvas) return;
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        loop();
        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <ScrollingBackground>
            <div className="absolute top-8 left-2 p-6" style={{ zIndex: 9999, pointerEvents: 'auto' }}>
                <button
                    onClick={handleSkip}
                    className="px-4 py-2 rounded-full border border-gray-400 text-gray-600 bg-transparent hover:bg-gray-100 transition-colors duration-300 focus:outline-none text-xl"
                >
                    跳过
                </button>
            </div>

            <div className="animated-background"></div>

            {/* Firework 作为静态背景 */}
            <div className="absolute w-full h-full top-0 left-0 overflow-hidden pointer-events-none" style={{ zIndex: 3 }}>
                <img
                    src={Firework}
                    alt="烟花"
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: 0.4
                    }}
                />
            </div>

            {/* canvas烟花绝对定位在文字左侧 */}
            <div style={{
                position: 'absolute',
                left: '50%',
                top: '40%',
                transform: 'translate(-120%, -50%)',
                width: 400,
                height: 400,
                zIndex: 20,
                pointerEvents: 'none'
            }}>
                <canvas
                    ref={canvasRef}
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        left: 50,
                        top: 0,
                        zIndex: 5,
                        pointerEvents: 'none',
                    }}
                />
            </div>

            {/* 文字居中 */}
            <div style={{
                position: 'absolute',
                left: '50%',
                top: '40%',
                transform: 'translate(-50%, -50%)',
                zIndex: 30,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <div style={{ position: 'relative' }}>
                    <img
                        src={Fire1}
                        alt="烟花1"
                        style={{
                            position: 'absolute',
                            width: '180px',
                            left: '-120px',
                            top: '-60px',
                            zIndex: 10,
                            animation: 'expandFromCenter 1.2s ease-out forwards',
                            filter: 'drop-shadow(0 0 30px #ffe06688) drop-shadow(0 0 60px #ffd70055)'
                        }}
                    />
                    <img
                        src={Fire2}
                        alt="烟花2"
                        style={{
                            position: 'absolute',
                            width: '120px',
                            left: '60px',
                            top: '-40px',
                            zIndex: 10,
                            animation: 'expandFromCenter 1.2s ease-out forwards',
                            filter: 'drop-shadow(0 0 30px #ffe06688) drop-shadow(0 0 60px #ffd70055)'
                        }}
                    />
                    <h1 className="expanding-text" style={{ position: 'relative', zIndex: 20, whiteSpace: 'nowrap' }}>欢迎回家</h1>
                </div>
            </div>

            {/* Doll 从右侧滑入，位置偏下 */}
            <div
                className="absolute top-0 bottom-0 w-1/2 flex justify-center items-end pb-2 slide-in-right"
                style={{ right: '-90px', zIndex: 999 }}
            >
                <img
                    src={Doll}
                    alt="Doll"
                    className="object-contain"
                    style={{
                        maxHeight: '85vh',
                        maxWidth: '100%',
                        filter: 'drop-shadow(0 15px 25px rgba(0, 0, 0, 0.4))'
                    }}
                />
            </div>
        </ScrollingBackground>
    );
};

export default LoginSuccessPageA;