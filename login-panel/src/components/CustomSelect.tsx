// src/components/CustomSelect.tsx
import React, { useState, useRef, useEffect } from 'react';

type CustomSelectProps = {
    options: string[];
    value: string;
    onChange: (value: string) => void;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ options, value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const selectRef = useRef<HTMLDivElement>(null);

    // 实现点击组件外部时关闭下拉菜单
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleOptionClick = (optionValue: string) => {
        onChange(optionValue); // 调用父组件传来的 onChange 函数
        setIsOpen(false);      // 选择后关闭菜单
    };

    return (
        <div className="relative" ref={selectRef}>
            {/* 显示当前值的按钮 */}
            <button
                type="button"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 bg-white rounded-md shadow-sm text-left cursor-default focus:outline-none focus:ring-1 !focus:ring-[#d4a67f] !focus:border-[#d4a67f] sm:text-sm"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="block truncate">{value}</span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </span>
            </button>

            {/* 下拉选项列表 */}
            {isOpen && (
                <ul className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                    {options.map((option) => (
                        <li
                            key={option}
                            // 这里是关键：自定义悬停样式
                            className="text-gray-900 cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-[#d4a67f] hover:text-white"
                            onClick={() => handleOptionClick(option)}
                        >
                            <span className="font-normal block truncate">{option}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default CustomSelect;