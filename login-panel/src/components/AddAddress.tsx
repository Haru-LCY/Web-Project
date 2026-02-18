import React, {useState} from "react";
import {AddressRegion, getAddressRegion} from "Plugins/UserService/Objects/AddressRegion";
import {getUserToken} from "Globals/GlobalStore";
import {AddContactAddressMessage} from "Plugins/UserService/APIs/AddContactAddressMessage";
import {UpdateContactAddressMessage} from "Plugins/UserService/APIs/UpdateContactAddressMessage";
import CustomSelect from "./CustomSelect";
import {Address} from "Plugins/UserService/Objects/Address";

/**
 * A unified modal component for adding and editing addresses.
 */
export function AddressModal ({
                          mode,
                          initialData,
                          onClose,
                          onSave
                      }: {
    mode: 'add' | 'edit';
    initialData?: Address;
    onClose: () => void;
    onSave: () => void;
}){
    // Initialize form state based on the mode
    const [detail, setDetail] = useState(initialData?.detail || "");
    const [region, setRegion] = useState(initialData?.region || AddressRegion.regionA);
    const [message, setMessage] = useState("");
    const userToken = getUserToken();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");

        // Determine the API call based on the mode
        const apiCall = mode === 'add'
            ? new AddContactAddressMessage(userToken, detail, region)
            : new UpdateContactAddressMessage(userToken, initialData!.addressID, detail, region);

        try {
            apiCall.send(
                () => {
                    onSave();  // Refresh the address list
                    onClose(); // Close the modal
                },
                (err: any) => {
                    setMessage(err.message || (mode === 'add' ? "添加失败" : "更新失败"));
                }
            );
        } catch (err: any) {
            setMessage(err.message || (mode === 'add' ? "添加失败" : "更新失败"));
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div
                className="p-6 rounded-2xl shadow-lg w-full max-w-md"
                style={{ backgroundColor: '#f7e9d7' }}
            >
                <h2 className="text-2xl font-bold mb-4">{mode === 'add' ? '添加新地址' : '编辑地址信息'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="text"
                            placeholder="详细地址"
                            className="w-full px-4 py-2 border rounded"
                            value={detail}
                            onChange={(e) => setDetail(e.target.value)}
                            required
                        />
                        <label htmlFor="region-select" className="block text-sm font-medium text-gray-700 mt-4">
                            请选择您的区域：
                        </label>
                        <CustomSelect
                            options={Object.values(AddressRegion)}
                            value={region}
                            onChange={(selectedRegion) => setRegion(getAddressRegion(selectedRegion))}
                        />
                    </div>
                    {message && <div className="text-red-500 text-sm">{message}</div>}
                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-white rounded"
                            style={{ backgroundColor: '#784c25' }}
                        >
                            {mode === 'add' ? '确认添加' : '确认更新'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};