import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Layout() {
  const { toast } = useStore();
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
