import ProjetosShowcase from "../../components/projetos/ProjetosShowcase";

export default function ProjetosPage() {
    return <ProjetosShowcase />;
}

/*
"use client";
//import Carrossel from '../../components/Carrossel';
import Image from "next/image";
import { useState, useEffect } from "react";
import ModalProjetos from "../../components/ModalProjetos";
//import Tecnologias from "../../components/Tecnologias";
import ProjetosCarrossel from "../../components/ProjetosCarrossel";
import CubeNavigator from "../../components/cube/CubeNavigator";

export default function Projetos() {
    const [selectedProject, setSelectedProject] = useState(null);
    const [face, setFace] = useState(0);
    const [modal, setModal] = useState(null);

    useEffect(() => {
        if (selectedProject) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }

        return () => {
            document.body.style.overflow = "auto";
        };
    }, [selectedProject]);

    const techColors = {
        Frontend: "bg-blue-500/20 text-blue-500 dark:text-blue-400",
        Backend: "bg-green-500/20 text-green-500 dark:text-green-400",
        BancoDeDados: "bg-purple-500/20 text-purple-500 dark:text-purple-400",
    };

    return (
        <div className="space-y-5">

            <div className="py-10">
                <CubeNavigator />
            </div>

            {selectedProject && (
                <ModalProjetos
                    project={selectedProject}
                    onClose={() => setSelectedProject(null)}
                />
            )}
        </div >
    );

};
*/