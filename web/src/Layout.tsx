import { Outlet } from 'react-router-dom';
import BottomNavbar from './components/BottomNavbar';

const Layout = () => {
    return (
        <>
            <main>
                <Outlet />
                <BottomNavbar />
            </main>
        </>
    );
};

export default Layout;   