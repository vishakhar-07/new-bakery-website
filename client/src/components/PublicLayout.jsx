
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

function PublicLayout() {
  const location = useLocation();

  return (
    <div className="w-full min-h-screen flex flex-col overflow-x-hidden">

      {/* Fixed Navbar */}
      <Navbar />

      {/* Main Website Content */}
      <main className="w-full flex-1 min-w-0 pt-[140px]">
        <div className="page-transition w-full min-w-0">
  <Outlet />
</div>
      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}

export default PublicLayout;
