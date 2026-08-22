"use client";

import { useState } from "react";
import Cube from "./Cube";
import useCubeDrag from "./useCubeDrag";
import ModalProjetos from "../ModalProjetos";

export default function CubeNavigator() {

    const [selectedProject, setSelectedProject] = useState(null);
    const [side, setSide] = useState(0);
    const [vertical, setVertical] = useState("middle");

    const rotateLeft = () => {

        if (vertical !== "middle") {

            setVertical("middle");
            return;

        }

        setSide((prev) => (prev + 1) % 4);

    };

    const rotateRight = () => {

        if (vertical !== "middle") {

            setVertical("middle");
            return;

        }

        setSide((prev) => (prev + 3) % 4);

    };

    const rotateTop = () => {

        setVertical("top");

    };

    const rotateBottom = () => {

        setVertical("bottom");

    };

    const drag = useCubeDrag({
        left: rotateLeft,
        right: rotateRight,
        top: rotateTop,
        bottom: rotateBottom
    });

    return (

        <section className="flex justify-around items-center py-20">
            <div

                {...drag}

            >

                <Cube
                    side={side}
                    vertical={vertical}
                    onSelect={(project)=>setSelectedProject(project)}
                    drag={drag}
                />

            </div>

            {
                selectedProject && (

                    <ModalProjetos
                        project={selectedProject}
                        onClose={() => setSelectedProject(null)}
                    />

                )
            }

            <div className="grid grid-cols-3 gap-3 pt-20">

                <div />

                <button
                    onClick={rotateTop}
                    className="bg-zinc-800 rounded-xl p-3"
                >
                    ▲
                </button>

                <div />

                <button
                    onClick={rotateLeft}
                    className="bg-zinc-800 rounded-xl p-3"
                >
                    ◀
                </button>

                <button
                    className="bg-zinc-700 rounded-xl p-3"
                >
                    SOS
                </button>

                <button
                    onClick={rotateRight}
                    className="bg-zinc-800 rounded-xl p-3"
                >
                    ▶
                </button>

                <div />

                <button
                    onClick={rotateBottom}
                    className="bg-zinc-800 rounded-xl p-3"
                >
                    ▼
                </button>

                <div />

            </div>

        </section>

    );

}