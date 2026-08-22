"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

export default function Slide() {
    const slides = [
        "/projetos/institucionais/modal-1.png",
        "/projetos/sos-musico/capa-musico-home.png",
        "/projetos/sos-advocacia/modal-agenda.png",
        "/projetos/saas-juridico.PNG",
    ];

    const slidesMobile = [
        "/projetos/sos-saude/modal-dashboard.png",
        "/projetos/sos-advocacia/modal-dashboard.png",
        "/projetos/institucionais/modal-1.png",
    ];

    const [current, setCurrent] = useState(0);
    const [startX, setStartX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        handleResize();

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    const activeSlides = isMobile ? slidesMobile : slides;
    const currentSlide = current % activeSlides.length;

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrent((prev) => (prev + 1) % activeSlides.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [activeSlides.length]);

    const handleStart = (x) => {
        setStartX(x);
        setIsDragging(true);
    };

    const handleEnd = (x) => {
        if (!isDragging) return;

        const diff = startX - x;

        if (diff > 50) {
            setCurrent((prev) => (prev + 1) % activeSlides.length);
        } else if (diff < -50) {
            setCurrent((prev) =>
                prev === 0 ? activeSlides.length - 1 : prev - 1
            );
        }

        setIsDragging(false);
    };

    return (
        <div
            className="relative w-[365px] md:w-188 h-81 md:h-109 overflow-hidden rounded-xl borda"
            onMouseDown={(e) => handleStart(e.clientX)}
            onMouseUp={(e) => handleEnd(e.clientX)}
            onTouchStart={(e) => handleStart(e.touches[0].clientX)}
            onTouchEnd={(e) => handleEnd(e.changedTouches[0].clientX)}
        >
            {activeSlides.map((img, index) => (
                <Image
                    key={index}
                    src={img}
                    alt={`Slide ${index + 1}`}
                    fill
                    priority={index === 0}
                    className={`absolute top-0 left-0 object-cover object-top transition-opacity duration-700 ${
                        index === currentSlide ? "opacity-100" : "opacity-0"
                    }`}
                />
            ))}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-50">
                {activeSlides.map((_, i) => (
                    <span
                        key={i}
                        onClick={() => setCurrent(i)}
                        className={`h-2 border rounded-full cursor-pointer transition-all ${
                            currentSlide === i
                                ? "w-6 bg-white"
                                : "w-2 bg-white/50"
                        }`}
                    />
                ))}
            </div>
        </div>
    );
}