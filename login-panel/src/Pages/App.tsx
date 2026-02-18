export const AppPagePath = "/app"; // 保留用户定义的导出
import React, { useState, useEffect } from 'react';
import config from '../config';
import './AppStyle.css'
type RegionClass = 'cls-1' | 'cls-2' | 'cls-3';

export default function InteractiveMap() {
    const [selectedClass, setSelectedClass] = useState<RegionClass | null>(null);
    const [svgContent, setSvgContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);

    // 从 MinIO 加载 SVG 内容
    useEffect(() => {
        const loadSvg = async () => {
            try {
                const temp_url = config.IP + config.bucket + config.map;
                const response = await fetch(temp_url);
                const svgText = await response.text();
                setSvgContent(svgText);
            } catch (error) {
                console.error('加载 SVG 失败:', error);
                setSvgContent('<svg><text x="20" y="50">地图加载失败</text></svg>');
            } finally {
                setIsLoading(false);
            }
        };

        loadSvg();
    }, []);

    // 处理区域点击事件
    const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
        console.log("kick！")
        const target = e.target as HTMLElement;
        const classList = target.classList;
        console.log(classList)
        // 检查点击的元素是否是区域元素
        if (classList.contains('cls-1') || classList.contains('cls-2') || classList.contains('cls-3')) {
            const regionClass =
                classList.contains('cls-1') ? 'cls-1' :
                    classList.contains('cls-2') ? 'cls-2' :
                        'cls-3' as RegionClass;

            setSelectedClass(prev => prev === regionClass ? null : regionClass);
        }
    };

    // 动态更新 SVG 区域样式
    useEffect(() => {
        // 延迟执行确保 DOM 已更新
        const timer = setTimeout(() => {
            const regions = document.querySelectorAll<SVGElement>('.cls-1, .cls-2, .cls-3');

            regions.forEach(region => {
                region.classList.toggle(
                    'region-active',
                    selectedClass !== null && region.classList.contains(selectedClass)
                );

                region.classList.toggle(
                    'region-inactive',
                    selectedClass !== null && !region.classList.contains(selectedClass)
                );
            });
        }, 0);

        return () => clearTimeout(timer);
    }, [selectedClass, svgContent]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-lg text-gray-600">地图加载中...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center min-h-screen p-4">

            <div className="w-full max-w-lg bg-white rounded-xl shadow-lg p-4 mb-6">
                <div
                    className="map-container"
                    onClick={handleMapClick}
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                />
            </div>

            <div className="mt-4 text-center">
                <p className="text-lg text-gray-700">
                    当前选中区域:
                    <span className="font-semibold ml-2">
            {selectedClass ? `类型 ${selectedClass.split('-')[1]}` : '无'}
          </span>
                </p>
                {selectedClass && (
                    <button
                        className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                        onClick={() => setSelectedClass(null)}
                    >
                        清除选择
                    </button>
                )}
            </div>
        </div>
    );
}