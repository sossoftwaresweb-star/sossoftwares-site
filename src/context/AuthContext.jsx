'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [perfil, setPerfil] = useState(null);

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