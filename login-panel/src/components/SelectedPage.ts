import {LoginSuccessPagePathA} from "Pages/User/LoginSuccessPage/LoginSuccessPageA";
import {RiderMainPagePath} from "Pages/Order/RiderMainPage";
import {StoreMainPagePath} from "Pages/Order/StoreMainPage";
import {UserRole} from "Plugins/UserService/Objects/UserRole";

export default function MainPage(userRole: UserRole){
    switch (userRole) {
        case 'buyer':
            return LoginSuccessPagePathA;
        case 'rider':
            return RiderMainPagePath;
        case 'store':
            return StoreMainPagePath;
    }
}