
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Login from "./Login";
import Dashboard from "./StudentDashboard.jsx";

function App() {
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setUser(data.session?.user ?? null);
            setChecking(false);
        });
        const { data: listener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
            }
        );

        return () => listener.subscription.unsubscribe();
    }, []);

    if (checking) return <p>Loading StudentVault...</p>;

    if (!user) {
        return <Login onLogin={setUser} />;
    }

    return <Dashboard user={user} />;
}

export default App;
