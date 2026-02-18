// CartPageHandlers.ts
import { GetCartMessage } from 'Plugins/CakeService/APIs/GetCartMessage';
import { DeleteCartMessage } from 'Plugins/CakeService/APIs/DeleteCartMessage';
import { AddOneItemMessage } from 'Plugins/CakeService/APIs/AddOneItemMessage';
import { MinusOneItemMessage } from 'Plugins/CakeService/APIs/MinusOneItemMessage';
import { AddOrderMessage } from 'Plugins/OrderService/APIs/AddOrderMessage';
import { GetContactAddressesMessage } from 'Plugins/UserService/APIs/GetContactAddressesMessage';
import { Address } from 'Plugins/UserService/Objects/Address';
import { CartItem } from 'Plugins/CakeService/Objects/CartItem';

export const fetchCartItems = (
    userToken: string,
    setCartItems: (items: CartItem[]) => void,
    setError: (error: string | null) => void,
    setLoading: (loading: boolean) => void
) => {
    setLoading(true);
    new GetCartMessage(userToken).send(
        (info: string) => {
            try {
                const parsedCakes: CartItem[] = JSON.parse(info);
                setCartItems(parsedCakes);
                setError(null);
            } catch (e) {
                setCartItems([]);
                setError('暂无蛋糕或数据格式错误');
            }
            setLoading(false);
        },
        (err: any) => {
            setError(err.message || '获取蛋糕列表失败');
            setCartItems([]);
            setLoading(false);
        }
    );
};

export const handleDeleteItem = (
    userToken: string,
    productID: string,
    fetchCartItems: () => void,
    showAlert: (content: React.ReactNode) => void,
    setSelectedItems: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
) => {
    if (!userToken) {
        showAlert('请先登录再进行操作！');
        return;
    }
    setSelectedItems(prevSelected => {
        const newSelected = { ...prevSelected };
        delete newSelected[productID];
        return newSelected;
    });
    new DeleteCartMessage(userToken, productID).send(
        () => {
            fetchCartItems();
        },
        (err: any) => {
            showAlert(`删除失败: ${err.message || '未知错误'}`);
        }
    );
};

export const handleMinusOneItem = (
    userToken: string,
    productID: string,
    fetchCartItems: () => void,
    showAlert: (content: React.ReactNode) => void
) => {
    if (!userToken) {
        showAlert('请先登录再进行操作！');
        return;
    }
    new MinusOneItemMessage(userToken, productID).send(
        () => {
            fetchCartItems();
        },
        (err: any) => {
            showAlert(`减少数量失败: ${err.message || '未知错误'}`);
        }
    );
};

export const handleAddOneItem = (
    userToken: string,
    productID: string,
    fetchCartItems: () => void,
    showAlert: (content: React.ReactNode) => void
) => {
    if (!userToken) {
        showAlert('请先登录再进行操作！');
        return;
    }
    new AddOneItemMessage(userToken, productID).send(
        () => {
            fetchCartItems();
        },
        (err: any) => {
            showAlert(`增加数量失败: ${err.message || '未知错误'}`);
        }
    );
};

export const handleCheckout = (
    userToken: string,
    setAddresses: (addresses: Address[]) => void,
    setAddressError: (error: string | null) => void,
    setIsAddressModalOpen: (isOpen: boolean) => void
) => {
    setAddressError(null);
    new GetContactAddressesMessage(userToken).send(
        (info: string) => {
            try {
                const parsedAddresses: Address[] = JSON.parse(info);
                setAddresses(parsedAddresses);
                setIsAddressModalOpen(true);
            } catch (e) {
                setAddressError('获取地址失败，数据解析错误。');
                setAddresses([]);
                setIsAddressModalOpen(true);
            }
        },
        (err: any) => {
            setAddressError(err.message || '获取地址列表失败，请稍后再试。');
            setAddresses([]);
            setIsAddressModalOpen(true);
        }
    );
};
