import { useEffect } from 'react';

/**
 * Decorative winter snowfall overlay for the landing page.
 * Logic adapted from https://github.com/ddosnotification/snow-theme (MIT License).
 */
export default function SnowfallEffect({
    density = 40,
    interval = 220,
    minSize = 0.7,
    maxSize = 1.4,
    minDuration = 6,
    maxDuration = 14,
    color = '#C4A83A',
    flakes = ['❄', '❅', '❆'],
}) {
    useEffect(() => {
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
                }
                @keyframes snowfall-fall {
                    0% { transform: translateY(0vh) translateX(0) rotate(0deg); }
                    100% { transform: translateY(100vh) translateX(20px) rotate(360deg); }
                }
            `;
            document.head.appendChild(styleSheet);
        }

        const container = document.createElement('div');
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:40;overflow:hidden;';
        document.body.appendChild(container);

        const createFlake = () => {
            if (container.children.length >= density) return;

            const flake = document.createElement('div');
            flake.className = 'snowfall-flake';
            flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];

            const size = Math.random() * (maxSize - minSize) + minSize;
            const duration = Math.random() * (maxDuration - minDuration) + minDuration;

            Object.assign(flake.style, {
                left: Math.random() * window.innerWidth + 'px',
                color,
                fontSize: '1em',
                textShadow: `0 0 6px ${color}66`,
                transform: `scale(${size})`,
                opacity: Math.random() * 0.5 + 0.35,
                animation: `snowfall-fall ${duration}s linear infinite`,
            });

            container.appendChild(flake);
            setTimeout(() => flake.remove(), duration * 1000);
        };

        for (let i = 0; i < 10; i++) createFlake();
        const timer = setInterval(createFlake, interval);

        const onResize = () => {
            Array.from(container.children).forEach((flake) => {
                if (parseInt(flake.style.left, 10) > window.innerWidth) {
                    flake.style.left = Math.random() * window.innerWidth + 'px';
                }
            });
        };
        window.addEventListener('resize', onResize);

        return () => {
            clearInterval(timer);
            window.removeEventListener('resize', onResize);
            container.remove();
        };
    }, [density, interval, minSize, maxSize, minDuration, maxDuration, color, flakes]);

    return null;
}
