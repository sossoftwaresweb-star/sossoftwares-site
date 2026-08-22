"use client";

import { useRef } from "react";

export default function useCubeDrag({
    left,
    right,
    top,
    bottom,
}) {

    const moved = useRef(false);

    const start = useRef({
        x: 0,
        y: 0
    });

    function onPointerUp(e) {

        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;

        if (Math.abs(dx) > Math.abs(dy)) {

            if (dx > 70) {
                right();
            }

            if (dx < -70) {
                left();
            }

        } else {
            if (dy > 70) {
                bottom();
            }

            if (dy < -70) {
                top();
            }

        }
    }

    function onPointerDown(e) {

        moved.current = false;

        start.current = {
            x: e.clientX,
            y: e.clientY
        };

    }

    function onPointerMove(e) {

        const dx = Math.abs(
            e.clientX - start.current.x
        );

        const dy = Math.abs(
            e.clientY - start.current.y
        );

        if (dx > 10 || dy > 10) {
            moved.current = true;
        }

    }

    return {
        onPointerDown,
        onPointerMove,
        onPointerUp
    };

}