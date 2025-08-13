import { Outlet } from "react-router-dom";
import Navigation from "./pages/Auth/Navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  return (
    <>
      <ToastContainer />
      <Navigation />
      <main className="min-h-screen xl:ml-20 lg:ml-20 transition-all duration-300">
        <Outlet />
      </main>
    </>
  );
};

export default App;
