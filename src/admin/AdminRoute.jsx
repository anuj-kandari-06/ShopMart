import { Navigate } from "react-router-dom";
import { useAdmin } from "../Context/AdminContext";

function AdminRoute({ children }) {
    const { adminUser, adminLoaded } = useAdmin();

    if (!adminLoaded) {
        return <div>Loading...</div>;
    }

    if (!adminUser || adminUser.role !== "admin") {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
}

export default AdminRoute;
