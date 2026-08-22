"use client";

import { motion } from "framer-motion";
import CubeFace from "./CubeFace";
import "./cube.css";
import { cubeFaces } from "@/data/cubeFaces";

const SIDE_ROTATIONS = [
    35,
    -55,
    -145,
    125,
];

export default function Cube({

    side,
    vertical,
    onSelect,
    drag
}) {

    let rotateX = -25;
    let rotateY = SIDE_ROTATIONS[side];

    if (vertical === "top") {

        rotateX = -115;

    }

    if (vertical === "bottom") {

        rotateX = 65;

    }

    return (

        <div className="cube-scene">

            <motion.div

                className="cube"

                animate={{

                    rotateX,
                    rotateY,

                }}

                transition={{

                    duration: 0.8,

                    ease: [0.22, 1, 0.36, 1]

                }}

            >

                {
                    cubeFaces.map((face) => (

                        <CubeFace
                            key={face.title}
                            title={face.project.title}
                            image={face.image}
                            className={face.className}
                            project={face.project}
                            onClick={onSelect}
                            drag={drag}
                        />

                    ))
                }

            </motion.div>

        </div>

    );

}