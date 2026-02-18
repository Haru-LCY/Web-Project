import React, {useEffect, useRef, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import cake01 from '../../assets/images/RegA/cake01.png';
import cake02 from '../../assets/images/RegA/cake02.png';
import cake03 from '../../assets/images/RegA/cake03.png';
import cake04 from '../../assets/images/RegA/cake04.png';
import cake05 from '../../assets/images/RegA/cake05.png';
import cake06 from '../../assets/images/RegA/cake06.png';
import cake07 from '../../assets/images/RegA/cake07.png';
import RegBG from '../../assets/images/RegBG.png';
import CuteFont01 from '../../assets/font/CuteFont01.ttf';
import {loginPagePath} from "Pages/User/LoginPage";
export const registerSuccessPagePath = '/register-success';

const cakes = [cake01, cake02, cake03, cake04, cake05, cake06, cake07];
const positions = [1 / 3, 5 / 6, 1 / 8, 1 / 2, 6 / 7, 1 / 4, 2 / 3];
const DROP_DURATION = 2500;
const DELAY = 300;
const FRAME_COUNT = 30;

export default function RegisterSuccessPage() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const navigate = useNavigate();
    const [showWelcomeText, setShowWelcomeText] = useState(false);
    const cakeWidthRef = useRef(window.innerWidth * 0.15);
    const originalImagesRef = useRef<HTMLImageElement[]>([]);
    const needsRebuildRef = useRef(false);
    const [bgImageHeight, setBgImageHeight] = useState(0);

    // 添加获取背景图片高度的效果
    useEffect(() => {
        const img = new Image();
        img.src = RegBG;
        img.onload = () => {
            setBgImageHeight(img.height);
        };
    }, []);

    // 创建滚动动画
    const scrollAnimation = `
        @font-face {
            font-family: 'CuteFont';
            src: url(${CuteFont01}) format('truetype');
            font-weight: normal;
            font-style: normal;
        }

        .welcome-text {
            font-family: 'CuteFont', '幼圆', 'YouYuan', sans-serif;
        }

        @keyframes welcomeTextAppear {
            from {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.5);
            }
            to {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
        }

        @keyframes scroll {
            from { background-position: 0 0; }
            to { background-position: 0 -${bgImageHeight}px; }
        }
    `;

    // 其余代码保持不变
    function preloadImages(srcs: string[], cakeWidth: number): Promise<HTMLImageElement[]> {
        return Promise.all(
            srcs.map(
                src =>
                    new Promise<HTMLImageElement>((resolve, reject) => {
                        const img = new Image();
                        img.src = src;
                        img.onload = () => resolve(img);
                        img.onerror = () => reject(new Error(`加载图像失败: ${src}`));
                    })
            )
        );
    }

    function createCakeFrames(image: HTMLImageElement, width: number, height: number, isCounterClockwise: boolean): HTMLCanvasElement[] {
        const frames: HTMLCanvasElement[] = [];

        for (let i = 0; i < FRAME_COUNT; i++) {
            const canvas = document.createElement('canvas');
            canvas.width = width * 1.5;
            canvas.height = height * 1.5;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;

            const progress = i / FRAME_COUNT;
            const angle = (isCounterClockwise ? -1 : 1) * progress * 0.8 * Math.PI;

            ctx.save();
            ctx.translate(width * 0.75, height * 0.75);
            ctx.rotate(angle);
            ctx.globalAlpha = 0.8;
            ctx.drawImage(image, -width/2, -height/2, width, height);
            ctx.restore();

            frames.push(canvas);
        }

        return frames;
    }

    useEffect(() => {
        let running = true;
        let animationId: number;
        let jumpTimer: NodeJS.Timeout;
        let welcomeTextTimer: NodeJS.Timeout;

        let width = window.innerWidth;
        let height = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;

        cakeWidthRef.current = width * 0.1;

        let cakeHeights: number[] = [];
        let cakeStartTimes: number[] = [];
        let cakeFramesCollection: HTMLCanvasElement[][] = [];

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;

            const newCakeWidth = width * 0.1;
            if (Math.abs(newCakeWidth - cakeWidthRef.current) > 1) {
                cakeWidthRef.current = newCakeWidth;
                needsRebuildRef.current = true;

                if (originalImagesRef.current.length > 0) {
                    cakeHeights = originalImagesRef.current.map(img =>
                        (img.height / img.width) * cakeWidthRef.current
                    );
                }
            }

            if (canvasRef.current) {
                canvasRef.current.width = width * dpr;
                canvasRef.current.height = height * dpr;
                canvasRef.current.style.width = width + 'px';
                canvasRef.current.style.height = height + 'px';
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);

        preloadImages(cakes, cakeWidthRef.current).then(images => {
            originalImagesRef.current = images;
            cakeHeights = images.map(img => (img.height / img.width) * cakeWidthRef.current);
            cakeStartTimes = cakes.map((_, i) => performance.now() + i * DELAY);

            rebuildFrames();
            startAnimation();
        });

        function rebuildFrames() {
            cakeFramesCollection = [];
            for (let i = 0; i < originalImagesRef.current.length; i++) {
                const isCounterClockwise = [1, 3, 5].includes(i);
                const frames = createCakeFrames(
                    originalImagesRef.current[i],
                    cakeWidthRef.current,
                    cakeHeights[i],
                    isCounterClockwise
                );
                cakeFramesCollection[i] = frames;
            }
            needsRebuildRef.current = false;
        }

        function startAnimation() {
            // 显示欢迎文字并设置自动跳转
            welcomeTextTimer = setTimeout(() => {
                setShowWelcomeText(true);

                // 文字动画完成后0.5秒跳转
                jumpTimer = setTimeout(() => {
                    running = false;
                    navigate(loginPagePath);
                }, 1800 + 500); // 动画时间 + 额外等待
            }, 700);

            function draw(now: number) {
                if (!running) return;

                if (needsRebuildRef.current) {
                    rebuildFrames();
                }

                const ctx = canvasRef.current?.getContext('2d');
                if (!ctx) return;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, width, height);

                for (let i = 0; i < cakes.length; i++) {
                    let t = (now - cakeStartTimes[i]) / DROP_DURATION;
                    if (t >= 1 || t < 0) continue;

                    const cakeHeight = cakeHeights[i];
                    const x = positions[i] * width - cakeWidthRef.current * 0.75;
                    const y = t * (height - cakeHeight) - cakeHeight * 0.25;

                    const frameIndex = Math.min(
                        Math.floor(t * FRAME_COUNT),
                        FRAME_COUNT - 1
                    );

                    if (cakeFramesCollection[i] && cakeFramesCollection[i][frameIndex]) {
                        ctx.drawImage(cakeFramesCollection[i][frameIndex], x, y);
                    } else {
                        const isCounterClockwise = [1, 3, 5].includes(i);
                        const rotate = (isCounterClockwise ? -1 : 1) * t * Math.PI;
                        ctx.save();
                        ctx.translate(x + cakeWidthRef.current * 0.75, y + cakeHeight * 0.75);
                        ctx.rotate(rotate);
                        ctx.globalAlpha = 0.8;
                        ctx.drawImage(originalImagesRef.current[i], -cakeWidthRef.current/2, -cakeHeight/2, cakeWidthRef.current, cakeHeight);
                        ctx.restore();
                    }
                }
                animationId = requestAnimationFrame(draw);
            }

            animationId = requestAnimationFrame(draw);
        }

        return () => {
            running = false;
            window.removeEventListener('resize', handleResize);
            if (animationId) cancelAnimationFrame(animationId);
            if (jumpTimer) clearTimeout(jumpTimer);
            if (welcomeTextTimer) clearTimeout(welcomeTextTimer);
        };
    }, [history]);

    return (
        <>
            <style>{scrollAnimation}</style>
            <div
                className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
                style={{
                    backgroundColor: '#f5ede6',
                    backgroundImage: `url(${RegBG})`,
                    backgroundRepeat: 'repeat-y',
                    backgroundSize: '100% auto',
                    animation: 'scroll 40s linear infinite',
                }}
            >
                {showWelcomeText && (
                    <div
                        className="welcome-text"
                        style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: '#63461f',
                            fontSize: 'min(5rem, 8vw)',
                            fontWeight: '900',
                            textAlign: 'center',
                            zIndex: 10,
                            whiteSpace: 'nowrap',
                            letterSpacing: '0.05em',
                            animation: 'welcomeTextAppear 1.8s ease-out forwards',
                            textShadow: `
                -1px -1px 1px rgba(255,255,255,0.9),
                1px 1px 2px rgba(0,0,0,0.6),
                0 0 15px rgba(255,255,255,0.8),
                0 0 25px rgba(255,255,255,0.6),
                0 0 35px rgba(255,255,255,0.4)
            `
                        }}
                    >
                        欢迎加入O-CAKE
                    </div>
                )}
            </div>
            <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none' }} />
        </>
    );
}