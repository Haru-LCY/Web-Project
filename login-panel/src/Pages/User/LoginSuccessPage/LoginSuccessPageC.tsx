import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RegBG from '../../../assets/images/RegBG.png';
import Comment1 from '../../../assets/images/AnimationCake/comment1.png';
import { LoginSuccessPagePathD } from './LoginSuccessPageD';

export const LoginSuccessPagePathC = '/login-success-c';

const LoginSuccessPageC: React.FC = () => {
    const navigate = useNavigate();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [showComment, setShowComment] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(LoginSuccessPagePathD);
        }, 2700);
        return () => clearTimeout(timer);
    }, [history]);

    // 1秒后显示Comment1图片
    useEffect(() => {
        const timer = setTimeout(() => setShowComment(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    // 烟花动画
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
            const x = Math.random() * canvas.width;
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
        <div
            className="register-success-container"
            style={{
                backgroundColor: '#f5ede6',
                backgroundImage: `url(${RegBG})`,
                backgroundRepeat: 'repeat-y',
                backgroundSize: '100% auto',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <style>
                {`
                @keyframes pop-bounce {
                  0% {
                    transform: scale(0);
                  }
                  70% {
                    transform: scale(1.15);
                  }
                  85% {
                    transform: scale(0.95);
                  }
                  100% {
                    transform: scale(1);
                  }
                }
                `}
            </style>
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 5,
                    pointerEvents: 'none',
                }}
            />
            <div className="animated-background"></div>
            <div
                className="falling-text-container"
                style={{
                    position: 'absolute',
                    top: '18%',
                    left: 0,
                    width: '100%',
                    zIndex: 10,
                }}
            >
                <span className="falling-char">十</span>
                <span className="falling-char">年</span>
                <span className="falling-char">老</span>
                <span className="falling-char">店</span>
                <span className="falling-char"> </span>
                <span className="falling-char">初</span>
                <span className="falling-char">心</span>
                <span className="falling-char">不</span>
                <span className="falling-char">改</span>
            </div>
            <div
                className="falling-text-container"
                style={{
                    position: 'absolute',
                    bottom: '18%',
                    left: 0,
                    width: '100%',
                    zIndex: 10,
                }}
            >
                <span className="falling-char reverse-fall" style={{ animationDelay: '1s' }}>好</span>
                <span className="falling-char reverse-fall" style={{ animationDelay: '1.1s' }}>评</span>
                <span className="falling-char reverse-fall" style={{ animationDelay: '1.2s' }}>如</span>
                <span className="falling-char reverse-fall" style={{ animationDelay: '1.3s' }}>潮</span>
                {/* Comment1 图片动画，只在 showComment 为 true 时渲染 */}
                {showComment && (
                    <img
                        src={Comment1}
                        alt=""
                        style={{
                            position: 'absolute',
                            left: 60,
                            bottom: -60,
                            width: 400,
                            height: 400,
                            zIndex: 11,
                            pointerEvents: 'none',
                            transformOrigin: 'center center',
                            animation: 'pop-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) both',
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default LoginSuccessPageC;