import { useNavigate } from 'react-router-dom';
import React, { useEffect } from 'react';
import RegBG from '../../../assets/images/RegBG.png';
import './LoginSuccessPage.css';
import { LoginSuccessPagePathC } from './LoginSuccessPageC';
import NewCake1 from '../../../assets/images/AnimationCake/NewCake1.png';
import NewCake2 from '../../../assets/images/AnimationCake/NewCake2.png';

export const LoginSuccessPagePathB = '/login-success-b';

const LoginSuccessPageB: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(LoginSuccessPagePathC);
        }, 2700);

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div
            className="register-success-container"
            style={{
                backgroundColor: '#f5ede6',
                backgroundImage: `url(${RegBG})`,
                backgroundRepeat: 'repeat-y',
                backgroundSize: '100% auto',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* 左侧蛋糕图片 */}
            <div
                className="absolute left-0 top-0 slide-in-left"
                style={{
                    zIndex: 5,
                    height: '85%',
                    filter: 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.4)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'
                }}
            >
                <img
                    src={NewCake1}
                    alt="Cake 1"
                    className="h-full object-contain"
                />
            </div>

            {/* 右侧蛋糕图片 */}
            <div
                className="absolute right-0 bottom-0 slide-in-right"
                style={{
                    zIndex: 5,
                    height: '85%',
                    filter: 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.4)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'
                }}
            >
                <img
                    src={NewCake2}
                    alt="Cake 2"
                    className="h-full object-contain"
                />
            </div>

            <div className="animated-background"></div>
            <div className="animated-text">
                <span className="char">震</span>
                <span className="char">撼</span>
                <span className="char">上</span>
                <span className="char">新</span>
            </div>
        </div>
    );
};

export default LoginSuccessPageB;