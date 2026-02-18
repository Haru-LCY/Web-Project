import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getUserToken } from "Globals/GlobalStore";
import { GetTransactionMessage } from 'Plugins/WalletService/APIs/GetTransactionMessage';
import { Transaction } from 'Plugins/WalletService/Objects/Transaction';
import { getTransactionTypeEnum } from 'Plugins/WalletService/Objects/TransactionType';
import { TopUpMessage } from "Plugins/WalletService/APIs/TopUpMessage";
import { WithdrawMessage } from "Plugins/WalletService/APIs/WithdrawMessage";
import ScrollingBackground from "../../components/ScrollingBackground";
import CustomModal from "../../components/CustomModal";
import ClickAnimation from "../../components/ClickAnimation";
import { GetBalanceMessage } from "Plugins/WalletService/APIs/GetBalanceMessage";
import { RawTransaction } from "Plugins/WalletService/Objects/RawTransaction";

export const WalletPagePath = "/wallet";

export default function WalletPage() {
    const [balance, setBalance] = useState<number | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState({ balance: true, history: true });
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'top-up' | 'withdrawal'>('top-up');
    const [amount, setAmount] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const navigate = useNavigate();
    const [modal, setModal] = useState({
        isOpen: false,
        title: '',
        content: '',
        onConfirm: undefined,
        showCancel: false,
        isSubmitting: false,
    });

    const userToken = getUserToken();

    const showAlert = (content: React.ReactNode, title = '提示', onConfirm?: () => void) => {
        setModal({
            isOpen: true,
            title,
            content: String(content),
            onConfirm: () => {
                onConfirm?.(); // 执行自定义逻辑
                setModal(prev => ({ ...prev, isOpen: false })); // 确保弹窗关闭
            },
            showCancel: !!onConfirm,
            isSubmitting: false,
        });
    };

    const fetchData = () => {
        setLoading({ balance: true, history: true });
        setError(null);

        new GetBalanceMessage(userToken).send(
            (newBalance: string) => {
                const numericBalance = parseFloat(newBalance);
                setBalance(isNaN(numericBalance) ? 0 : numericBalance);
                setLoading(prev => ({ ...prev, balance: false }));
            },
            (err: Error) => {
                showAlert('获取余额失败，请稍后重试！');
                setLoading(prev => ({ ...prev, balance: false }));
            }
        );

        new GetTransactionMessage(userToken).send(
            (responseString: string) => {
                try {
                    const jsonStrings: string[] = JSON.parse(responseString);
                    if (Array.isArray(jsonStrings)) {
                        const newTransactions = jsonStrings.map(jsonString => {
                            const raw: RawTransaction = JSON.parse(jsonString);
                            return new Transaction(
                                raw.transactionID,
                                raw.userID,
                                raw.orderID,
                                parseFloat(raw.amount) || 0,
                                getTransactionTypeEnum(raw.transactionType),
                                raw.timeStamp
                            );
                        });
                        setTransactions(newTransactions);
                    } else {
                        showAlert('获取交易记录失败，数据格式无效！');
                        setTransactions([]);
                    }
                } catch (e) {
                    showAlert('获取交易记录失败，数据解析错误！');
                    setTransactions([]);
                }
                setLoading(prev => ({ ...prev, history: false }));
            },
            (err: Error) => {
                showAlert('获取交易记录失败，请稍后重试！');
                setLoading(prev => ({ ...prev, history: false }));
            }
        );
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = () => {
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            showAlert('请输入有效的金额！');
            return;
        }
        setIsSubmitting(true);
        const Message = activeTab === 'top-up' ? TopUpMessage : WithdrawMessage;
        const actionText = activeTab === 'top-up' ? '充值' : '提现';
        new Message(userToken, numAmount).send(
            () => {
                showAlert(`${actionText}成功！`, '成功', () => {
                    setAmount('');
                    fetchData();
                });
                setIsSubmitting(false);
            },
            (err: Error) => {
                showAlert(`${actionText}失败: ${err.message || '未知错误'}`);
                setIsSubmitting(false);
            }
        );
    };

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <div className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12">
                    <div className="max-w-4xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="money" className="mr-3 text-3xl">💰</span>
                                充值与提现
                            </h2>
                            <div className="flex space-x-4">
                                <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded-full hover:bg-amber-50 transition duration-300" style={{ borderColor: '#a3754e', color: '#a3754e' }}>返回上一页</button>
                            </div>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                            <div className="space-y-6">
                                <div className="p-6 rounded-lg" style={{ backgroundColor: '#fff3e3' }}>
                                    <h3 className="text-lg font-semibold text-amber-800">当前余额</h3>
                                    {loading.balance ? <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-2"></div> : <p className="text-4xl font-bold text-amber-900 mt-1">¥{balance?.toFixed(2) ?? '0.00'}</p>}
                                </div>
                                <div className="p-6 rounded-lg border" style={{ borderColor: '#e9d5c3' }}>
                                    <div className="flex border-b mb-4" style={{ borderColor: '#e9d5c3' }}>
                                        <button onClick={() => setActiveTab('top-up')} className={`py-2 px-4 font-semibold transition-colors duration-300 ${activeTab === 'top-up' ? 'border-b-2 text-amber-800' : 'text-gray-500'}`} style={{ borderColor: '#a3754e' }}>我要充值</button>
                                        <button onClick={() => setActiveTab('withdrawal')} className={`py-2 px-4 font-semibold transition-colors duration-300 ${activeTab === 'withdrawal' ? 'border-b-2 text-amber-800' : 'text-gray-500'}`} style={{ borderColor: '#a3754e' }}>我要提现</button>
                                    </div>
                                    <div className="space-y-4">
                                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">{activeTab === 'top-up' ? '充值金额' : '提现金额'}</label>
                                        <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="请输入金额" className="w-full px-4 py-2 border rounded-md focus:ring-amber-500 focus:border-amber-500" style={{ borderColor: '#e9d5c3' }}/>
                                        <button onClick={handleSubmit} disabled={isSubmitting} className="w-full px-4 py-3 text-white rounded-lg hover:opacity-90 transition duration-300 flex items-center justify-center" style={{ backgroundColor: activeTab === 'top-up' ? '#a3754e' : '#a14545' }}>{isSubmitting ? '处理中...' : (activeTab === 'top-up' ? '确认充值' : '确认提现')}</button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-amber-800 flex items-center"><span role="img" aria-label="scroll" className="mr-2">📜</span> 交易历史</h3>
                                {loading.history ? ( <div className="text-center p-4"><p className="text-gray-500">正在加载交易记录...</p></div> ) : error ? ( <div className="text-center text-red-500 bg-red-50 p-4 rounded-lg"><p>⚠️ {error}</p></div> ) : transactions.length === 0 ? ( <div className="text-center p-4 bg-amber-50 rounded-lg"><p className="text-amber-700">暂无交易记录</p></div> ) : (
                                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                                        {transactions.filter(tx => tx.amount !== 0).map(tx => (
                                            <div key={tx.transactionID} className="p-3 rounded-lg flex justify-between items-center" style={{ backgroundColor: '#fff3e3' }}>
                                                <div>
                                                    <p className={`font-semibold ${tx.amount >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                                        {tx.transactionType}
                                                    </p>
                                                    {/*<p className="text-sm text-gray-500">*/}
                                                    {/* {tx.timeStamp ? new Date(tx.timeStamp).toLocaleString() : '无可用日期'}*/}
                                                    {/*</p>*/}
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-lg">
                                                        {`${tx.amount >= 0 ? '+' : ''}${tx.amount.toFixed(2)}`}
                                                    </p>
                                                    <p className={'text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800'}>成功</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 p-6 text-center text-gray-500 text-sm border-t" style={{ borderColor: '#e9d5c3' }}>
                            <p>© O-CAKE 美味蛋糕店 - 为您提供最优质的蛋糕体验</p>
                        </div>
                    </div>
                </div>

                <CustomModal
                    isOpen={modal.isOpen}
                    title={modal.title}
                    content={modal.content}
                    onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={modal.onConfirm}
                    showCancel={modal.showCancel}
                    isSubmitting={modal.isSubmitting}
                />
            </ScrollingBackground>
        </ClickAnimation>
    );
}