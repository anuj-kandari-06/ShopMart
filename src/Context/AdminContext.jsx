import { createContext, useContext, useEffect, useState } from "react";

const AdminContext = createContext();
const API_URL = "http://localhost:5000";

export function AdminProvider({ children }) {
    const [adminUser, setAdminUser]= useState(null);
    const [adminLoaded, setAdminLoaded] = useState(false);

    useEffect(()=>{
        const checkAdminSession = async ()=>{
            try{
                const response = await fetch(`${API_URL}/api/admin/me`, {
                    credentials :"include"
                });

                if(!response.ok){
                    setAdminUser(null);
                    return;
                }
                const data = await response.json();
                setAdminUser(data.user);
            }catch(error){
                console.error("Admin session error:", error);
                setAdminUser(null);
            }finally{
                setAdminLoaded(true);
            }
        };
        checkAdminSession();
    }, []);

    const loginAdmin = async (email, password)=>{
        const response = await fetch(`${API_URL}/api/admin/login`, {
            method: "POST",
            headers :{
                "Content-Type":"application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email, password
            })
        });
        const data = await response.json();
        if(!response.ok){
            throw new Error(data.message || "Admin login failed");
        }
        setAdminUser(data.user);
        return data;
    };
    const logoutAdmin = async () =>{
        const response = await fetch(`${API_URL}/api/admin/logout`, {
            method: "POST",
            credentials: "include"
        });
        if(!response.ok){
            throw new Error("Admin logout failed");
        }
        setAdminUser(null);
    };

    return(
        <AdminContext.Provider
        value={{
            adminUser,
            adminLoaded,
            loginAdmin,
            logoutAdmin
        }}
        >
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin(){
    return useContext(AdminContext);
}