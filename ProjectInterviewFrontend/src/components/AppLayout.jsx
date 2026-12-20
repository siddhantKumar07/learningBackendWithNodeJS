import AppNavbar from "./AppNavbar.jsx";

const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNavbar />
      {children}
    </div>
  );
};

export default AppLayout;
