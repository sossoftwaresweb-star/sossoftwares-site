import { transporter } from "@/lib/mail";

export async function POST(request) {

    try {

        const {
            nome,
            empresa,
            email,
            telefone,
            mensagem
        } = await request.json();

        if (!nome || !email || !mensagem) {

            return Response.json(
                {
                    success: false,
                    message: "Preencha os campos obrigatórios."
                },
                {
                    status: 400
                }
            );

        }

        await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.EMAIL_USER,

            subject: "Novo orçamento - SOS Softwares",

            text: `
Nova solicitação de orçamento

Nome:
${nome}

Empresa:
${empresa || "-"}

Email:
${email}

Telefone:
${telefone || "-"}

Mensagem:

${mensagem}
            `

        });

        return Response.json({

            success: true

        });

    } catch (error) {

        console.error(error);

        return Response.json({

            success: false,
            message: "Erro ao enviar."

        }, {

            status: 500

        });

    }

}