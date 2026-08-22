import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

import { NextResponse } from 'next/server';

export async function POST(req) {
    const body = await req.json()

    const { nome, email, senha, telefone, empresa } = body

    const { data, error } =
        await supabaseAdmin.auth.admin.createUser({
            email,
            password: senha,
            email_confirm: true,
        })

    if (error) {
        return NextResponse.json(
            { error: error.message },
            { status: 400 }
        )
    }

    await supabaseAdmin
        .from('clientes')
        .insert({
            id: data.user.id,
            nome,
            email,
            telefone,
            empresa,
            role: 'cliente',
        })

    return NextResponse.json({
        success: true,
    })
};