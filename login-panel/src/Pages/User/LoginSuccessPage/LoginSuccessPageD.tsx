import { useNavigate } from 'react-router-dom';
import React, { useEffect } from 'react';
import RegBG from '../../../assets/images/RegBG.png';
import LOGO from '../../../assets/images/LOGO.png';
import './LoginSuccessPage.css';
import { UserHomePagePath } from './UserHome';
import ShiningCake from '../../../components/ShiningCake';

export const LoginSuccessPagePathD = '/login-success-d';

const LoginSuccessPageD: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(UserHomePagePath);
        }, 3000);

        return () => clearTimeout(timer);
    }, [history]);

    return (
        <div
            className="register-success-container"
            style={{
                position: 'relative',
                backgroundColor: '#f5ede6',
                backgroundImage: `url(${RegBG})`,
                backgroundRepeat: 'repeat-y',
                backgroundSize: '100% auto',
                height: '100vh',
                overflow: 'hidden',
            }}
        >
            <ShiningCake cakeWidth="200px" flashDuration={1.5} flashInterval={0.5}>
                {/* LOGO 图片容器 */}
                <div className="logo-container">
                    <img src={LOGO} alt="LOGO" className="logo-image" />
                </div>
                <div className="animated-background"></div>
                <div className="flowing-text-container">
                    <span className="flowing-char">纵</span>
                    <span className="flowing-char">享</span>
                    <span className="flowing-char">美</span>
                    <span className="flowing-char">味</span>
                </div>
            </ShiningCake>
        </div>
    );
};

export default LoginSuccessPageD;