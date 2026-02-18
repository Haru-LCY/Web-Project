import { NavigateFunction, To } from 'react-router-dom';

// 基本重定向
export const redirect = (url: string, navigate: NavigateFunction) => {
    navigate(url);
};

// 带路径参数的重定向
export const redirectWithPathParam = <T extends object>(
    url: string,
    navigate: NavigateFunction,
    param: T
) => {
    const queryParams = new URLSearchParams();

    Object.entries(param).forEach(([key, value]) => {
        queryParams.append(key, String(value));
    });

    navigate(`${url}?${queryParams.toString()}`);
};

// 带状态参数的重定向 (修正版)
export const redirectWithPara = <T,>(
    url: string,
    navigate: NavigateFunction,
    para: T
) => {
    navigate(url, { state: para });
};