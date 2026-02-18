import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserToken } from "Globals/GlobalStore";
import { Transaction } from 'Plugins/WalletService/Objects/Transaction';
import { TransactionType, getTransactionTypeEnum } from 'Plugins/WalletService/Objects/TransactionType';
import CustomModal from "../../components/CustomModal";
import ScrollingBackground from '../../components/ScrollingBackground';
import ClickAnimation from "../../components/ClickAnimation";
import { AllTransactionMessage } from "Plugins/WalletService/APIs/AllTransactionMessage";
import { GetBalanceMessage } from "Plugins/WalletService/APIs/GetBalanceMessage";

const displayConfig: Record<TransactionType, { name: string; enabled: boolean }> = {
    [TransactionType.Payment]: { name: "售出蛋糕收益", enabled: true },
    [TransactionType.DeliveryFeePayout]: { name: "支付配送费", enabled: true },
    [TransactionType.Refund]: { name: "向买家退款", enabled: true },
    [TransactionType.TopUp]: { name: "充值", enabled: false },
    [TransactionType.Withdrawal]: { name: "提现", enabled: false },
    [TransactionType.AdminAdjustment]: { name: "管理员调整", enabled: false },
    [TransactionType.Penalty]: { name: "违约扣款", enabled: false },
    [TransactionType.Unknown]: { name: "未知类型", enabled: false },
};

function initGroupedTransactions(): Record<TransactionType, Transaction[]> {
    const initialGroups = {} as Record<TransactionType, Transaction[]>;
    for (const type in displayConfig) {
        if (displayConfig[type as TransactionType].enabled) {
            initialGroups[type as TransactionType] = [];
        }
    }
    return initialGroups;
}

export const StoreWalletPagePath = "/storewallet";

export default function StoreAllTransactionPage() {
    const [balance, setBalance] = useState<number | null>(null);
    const [groupedTransactions, setGroupedTransactions] = useState<Record<TransactionType, Transaction[]>>(initGroupedTransactions());
    const [loading, setLoading] = useState({ balance: true, history: true });
    const [modal, setModal] = useState({
        isOpen: false,
        title: '',
        content: '',
        onConfirm: undefined,
        showCancel: false,
        isSubmitting: false,
    });
    const navigate = useNavigate();
    const userToken = getUserToken();

    const showAlert = (content: React.ReactNode, title = '提示', onConfirm?: () => void) => {
        setModal({
            isOpen: true,
            title,
            content: String(content),
            onConfirm: onConfirm || (() => setModal(prev => ({ ...prev, isOpen: false }))),
            showCancel: !!onConfirm,
            isSubmitting: false,
        });
    };

    useEffect(() => {
        // ... (data fetching logic remains the same)
        setLoading({ balance: true, history: true });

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

        new AllTransactionMessage(userToken).send(
            (responseString: string) => {
                try {
                    const jsonStrings: string[] = JSON.parse(responseString);
                    const newGrouped = initGroupedTransactions();

                    for (const str of jsonStrings) {
                        const obj = JSON.parse(str);
                        const txType = getTransactionTypeEnum(obj.transactionType);

                        if (displayConfig[txType] && displayConfig[txType].enabled) {
                            const tx = new Transaction(
                                obj.transactionID,
                                obj.userID,
                                obj.orderID,
                                parseFloat(obj.amount) || 0,
                                txType,
                                obj.timeStamp
                            );
                            newGrouped[tx.transactionType].push(tx);
                        }
                    }
                    setGroupedTransactions(newGrouped);
                } catch (e) {
                    showAlert('交易记录解析失败，请稍后重试！');
                }
                setLoading(prev => ({ ...prev, history: false }));
            },
            (err: Error) => {
                showAlert('获取交易记录失败，请稍后重试！');
                setLoading(prev => ({ ...prev, history: false }));
            }
        );
    }, [userToken]);

    return (
        <ClickAnimation>
            <ScrollingBackground>
                <div className="w-full pt-12 px-6 sm:px-6 lg:px-8 pb-12">
                    <div className="max-w-5xl mx-auto rounded-xl shadow-lg overflow-hidden" style={{ backgroundColor: '#fffaf5' }}>
                        {/* Header and Balance sections remain the same */}
                        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: '#e9d5c3' }}>
                            <h2 className="text-3xl font-bold cute-font-title flex items-center">
                                <span role="img" aria-label="store" className="mr-3 text-3xl">🏪</span>
                                店家交易总览
                            </h2>
                        </div>
                        <div className="p-6">
                            <div className="p-6 rounded-lg" style={{ backgroundColor: '#fff3e3' }}>
                                <h3 className="text-lg font-semibold text-amber-800">当前店家总收益</h3>
                                {loading.balance ? (
                                    <div className="h-8 w-32 bg-gray-200 animate-pulse rounded mt-2"></div>
                                ) : (
                                    <p className="text-4xl font-bold text-amber-900 mt-1">
                                        ¥{balance?.toFixed(2) ?? '0.00'}
                                    </p>
                                )}
                            </div>
                        </div>

                        {loading.history ? (
                            <div className="text-center p-8 text-gray-500">正在载入交易记录...</div>
                        ) : (
                            Object.keys(groupedTransactions).map(type => (
                                <div key={type} className="p-6 border-t" style={{ borderColor: '#e9d5c3' }}>
                                    <h3 className="text-xl font-semibold text-amber-800 mb-4">
                                        {displayConfig[type as TransactionType]?.name || type}
                                    </h3>
                                    {groupedTransactions[type as TransactionType].length === 0 ? (
                                        <p className="text-sm text-gray-500">没有此类型的交易纪录</p>
                                    ) : (
                                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                                            {groupedTransactions[type as TransactionType].map(tx => {
                                                // MODIFICATION: Add DeliveryFeePayout to the inversion logic
                                                const needsInversion =
                                                    tx.transactionType === TransactionType.Payment ||
                                                    tx.transactionType === TransactionType.Refund ||
                                                    tx.transactionType === TransactionType.DeliveryFeePayout;

                                                const displayAmount = needsInversion ? -tx.amount : tx.amount;

                                                return (
                                                    <div key={tx.transactionID} className="p-3 rounded-lg flex justify-between items-center" style={{ backgroundColor: '#fff3e3' }}>
                                                        <div className="flex-1">
                                                            <p className="font-medium text-gray-700">订单号: {tx.orderID || 'N/A'}</p>
                                                            <p className="text-sm text-blue-600 mt-1">用户ID: {tx.userID}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className={`text-lg font-bold ${displayAmount >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                                                {displayAmount >= 0 ? '+' : ''}{displayAmount.toFixed(2)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}

                        {/* Footer remains the same */}
                        <div className="p-6 text-center text-gray-500 text-sm border-t" style={{ borderColor: '#e9d5c3' }}>
                            <p>© O-CAKE 美味蛋糕店 - 店家资金透明一览无遗</p>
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