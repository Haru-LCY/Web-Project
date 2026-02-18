import create from 'zustand'

const globalStore = create<{
    userToken:string,
    userAvatar:string,
}>(() => ({
    userToken: "",
    userAvatar: "",
}))

export const getUserToken = ()=> globalStore.getState().userToken
export const setUserToken= (userToken: string) => globalStore.setState({ userToken})
export const useUserToken= () => globalStore(state => state.userToken)

export const getUserAvatar = ()=> globalStore.getState().userAvatar
export const setUserAvatar= (userAvatar: string) => globalStore.setState({ userAvatar})
export const useUserAvatar= () => globalStore(state => state.userAvatar)