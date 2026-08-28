'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
//import { supabase } from '../lib/supabase';
import { createClient } from "@/lib/supabase/client";

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [perfil, setPerfil] = useState(null);
    const supabase = createClient();

    const carregarUsuario = useCallback(async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        setUser(user ?? null);

        if (user) {
            const { data } = await supabase
                .from("perfis")
                .select("*")
                .eq("id", user.id)
                .single();

            setPerfil(data ?? null);
        } else {
            setPerfil(null);
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        // A leitura inicial sincroniza o estado React com a sessão externa.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void carregarUsuario();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);

            if (!session?.user) {
                setPerfil(null);
            }
        });

        return () => subscription.unsubscribe();
    }, [carregarUsuario]);

    async function logout() {
        await supabase.auth.signOut()
        setUser(null)
        setPerfil(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                perfil,
                loading,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
