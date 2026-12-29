import { useEffect } from 'react';

/**
 * Decorative winter snowfall overlay for the landing page.
 * Logic adapted from https://github.com/ddosnotification/snow-theme (MIT License),
 * extended with drift/sway, depth-of-field, and reduced-motion/visibility handling.
 */
export default function SnowfallEffect({
    density = 40,
    interval = 220,
    minSize = 0.6,
    maxSize = 1.6,
    minDuration = 7,
    maxDuration = 16,
    colors = ['#C4A83A', '#E8D44D', '#DCCB8A'],
    flakes = ['❄', '❅', '❆'],
}) {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }

        const isMobile = window.innerWidth < 640;
        const effectiveDensity = isMobile ? Math.round(density * 0.5) : density;
        const effectiveInterval = isMobile ? interval * 1.6 : interval;

        const styleId = 'snowfall-effect-styles';
        if (!document.getElementById(styleId)) {
            const styleSheet = document.createElement('style');
            styleSheet.id = styleId;
            styleSheet.textContent = `
                .snowfall-flake {
                    position: fixed;
                    top: -10px;
                    font-family: Arial, sans-serif;
                    cursor: default;
                    user-select: none;
                    pointer-events: none;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                    will-change: transform, opacity;
                }
                .snowfall-paused .snowfall-flake {
                    animation-play-state: paused;
                }
                @keyframes snowfall-drift-a {
                    0%   { transform: translateY(0vh) translateX(0) rotate(0deg); }
                    25%  { transform: translateY(25vh) translateX(18px) rotate(90deg); }
                    50%  { transform: translateY(50vh) translateX(-10px) rotate(180deg); }
                    75%  { transform: translateY(75vh) translateX(14px) rotate(270deg); }
                    100% { transform: translateY(105vh) translateX(0) rotate(360deg); }
                }
                @keyframes snowfall-drift-b {
                    0%   { transform: translateY(0vh) translateX(0) rotate(0deg); }
                    25%  { transform: translateY(25vh) translateX(-22px) rotate(-70deg); }
                    50%  { transform: translateY(50vh) translateX(6px) rotate(-150deg); }
                    75%  { transform: translateY(75vh) translateX(-16px) rotate(-260deg); }
                    100% { transform: translateY(105vh) translateX(0) rotate(-360deg); }
                }
                @keyframes snowfall-drift-c {
                    0%   { transform: translateY(0vh) translateX(0) rotate(0deg); }
                    50%  { transform: translateY(50vh) translateX(30px) rotate(140deg); }
                    100% { transform: translateY(105vh) translateX(-8px) rotate(320deg); }
                }
            `;
            document.head.appendChild(styleSheet);
        }

        const container = document.createElement('div');
        container.id = 'snowfall-effect-container';
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:40;overflow:hidden;';
        document.body.appendChild(container);

        const drifts = ['snowfall-drift-a', 'snowfall-drift-b', 'snowfall-drift-c'];

        const createFlake = () => {
            if (container.children.length >= effectiveDensity) return;

            const flake = document.createElement('div');
            flake.className = 'snowfall-flake';
            flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];

            const size = Math.random() * (maxSize - minSize) + minSize;
            const duration = Math.random() * (maxDuration - minDuration) + minDuration;
            const drift = drifts[Math.floor(Math.random() * drifts.length)];
            const color = colors[Math.floor(Math.random() * colors.length)];

            // Depth-of-field: smaller flakes read as further away — softer, blurrier, fainter.
            const depth = (size - minSize) / (maxSize - minSize || 1);
            const blur = (1 - depth) * 1.4;
            const opacity = 0.3 + depth * 0.5;

            Object.assign(flake.style, {
                left: Math.random() * window.innerWidth + 'px',
                color,
                fontSize: '1em',
                textShadow: `0 0 ${3 + depth * 5}px ${color}66`,
                filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none',
                transform: `scale(${size.toFixed(2)})`,
                opacity: opacity.toFixed(2),
                animation: `${drift} ${duration}s linear infinite`,
            });

            container.appendChild(flake);
            setTimeout(() => flake.remove(), duration * 1000);
        };

        for (let i = 0; i < 10; i++) createFlake();
        let timer = setInterval(createFlake, effectiveInterval);

        const onResize = () => {
            Array.from(container.children).forEach((flake) => {
                if (parseInt(flake.style.left, 10) > window.innerWidth) {
                    flake.style.left = Math.random() * window.innerWidth + 'px';
                }
            });
        };
        window.addEventListener('resize', onResize);

        // Pause creation + CSS animations when the tab isn't visible, to save battery/CPU.
        const onVisibilityChange = () => {
            if (document.hidden) {
                clearInterval(timer);
                container.classList.add('snowfall-paused');
            } else {
                container.classList.remove('snowfall-paused');
                timer = setInterval(createFlake, effectiveInterval);
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);

        return () => {
            clearInterval(timer);
            window.removeEventListener('resize', onResize);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            container.remove();
        };
    }, [density, interval, minSize, maxSize, minDuration, maxDuration, colors, flakes]);

    return null;
}
