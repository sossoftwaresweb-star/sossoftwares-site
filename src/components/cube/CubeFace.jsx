"use client";

import Image from "next/image";

export default function CubeFace({
    title,
    image,
    className = "",
    project,
    onClick,
    style = {},
}) {
    return (
        <div
            className={`cube-face ${className}`}
            onClick={() => onClick(project)}
            style={style}
        >
            <div className="cube-face__header">
                <span className="cube-face__title">
                    {title}
                </span>
            </div>

            <div className="cube-face__image">
                <Image
                    src={image}
                    alt={title}
                    fill
                    sizes="320px"
                    draggable={false}
                    className="pointer-events-none object-contain"
                />
            </div>
        </div>
    );
}