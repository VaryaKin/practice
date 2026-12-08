import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import GlobalNotificationsListener from '../components/GlobalNotificationsListener';

export default function MainLayout() {
  return (
    <>
      <GlobalNotificationsListener />
      <div className="flex min-h-screen bg-bgMain">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}