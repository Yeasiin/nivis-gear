import Lenis from "lenis"
import { gsap } from "gsap";
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const lenis = new Lenis();
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);
lenis.on('scroll', ScrollTrigger.update);

const tl = gsap.timeline();

function init() {

    tl.set('#hero-video', {
        opacity: 0,
        borderRadius: 8,
        height: '240px',
        width: 7 / 16 * 100 + '%',
    }).set("#header", {
        opacity: 0,
        y: -35
    }).set("#materials-section", {
        opacity: 0,
        y: -45
    })
    tl.to('#hero-video', {
        opacity: 1,
    }).to("#hero-video", {
        width: "100%",
        height: '100%',
        borderRadius: 0,
        duration: 1,
        delay: 1.5
    }).to("#materials-section", {
        opacity: 1,
        y: 0
    }).to("#header", {
        opacity: 1,
        y: 0
    }, '-=0.2')
}

document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);
    init();
    initCards();
});

function initCards() {
    const cards = gsap.utils.toArray(".card-showcase") as HTMLElement[];
    if (cards.length === 0) return;

    const sticky = document.querySelector(".cards-sticky") as HTMLElement;
    if (!sticky) return;

    const offsetY = 12;
    const scaleStep = 0.02;

    // Create background layers from data-bg attributes
    const bgContainer = document.createElement("div");
    bgContainer.className = "cards-bg-container";

    cards.forEach((card) => {
        const bgUrl = card.dataset.bg;
        if (bgUrl) {
            const bg = document.createElement("div");
            bg.className = "card-bg";
            bg.style.backgroundImage = `url(${bgUrl})`;
            bgContainer.appendChild(bg);

            // Preload image so the crossfade is ready
            const img = new Image();
            img.src = bgUrl;
        }
    });
    sticky.prepend(bgContainer);

    const bgs = gsap.utils.toArray(".card-bg") as HTMLElement[];

    // First background visible
    if (bgs.length > 0) {
        gsap.set(bgs, { opacity: 0 });
        gsap.set(bgs[0], { opacity: 1 });
    }

    // Set initial stacked state so there is no jump when ScrollTrigger starts.
    // Front card is on top; deeper cards sit lower and smaller.
    cards.forEach((card, i) => {
        const depth = i;
        gsap.set(card, {
            zIndex: cards.length - i,
            y: depth * offsetY,
            scale: 1 - depth * scaleStep,
            opacity: 1
        });
    });

    const tll = gsap.timeline({
        scrollTrigger: {
            trigger: ".cards",
            start: "top top",
            end: () => "+=" + (cards.length * window.innerHeight),
            scrub: 1,
            pin: ".cards-sticky",
            anticipatePin: 1
        }
    });

    for (let i = 0; i < cards.length - 1; i++) {
        const currentCard = cards[i];
        const timeLabel = `step-${i}`;

        tll.addLabel(timeLabel);

        // Current front card moves out and lifts slightly.
        tll.to(currentCard, {
            yPercent: -100,
            scale: 1 + (scaleStep * -1),
            duration: 1,
            ease: "none"
        }, timeLabel);

        // Every card behind slides up one level and scales up.
        for (let j = i + 1; j < cards.length; j++) {
            const behindCard = cards[j];
            const oldDepth = j - i;
            const newDepth = Math.max(0, oldDepth - 1);

            tll.to(behindCard, {
                y: newDepth * offsetY,
                scale: 1 - newDepth * scaleStep,
                duration: 1,
                ease: "none"
            }, timeLabel);
        }

        // Crossfade background to the next card's image
        if (bgs.length > i + 1) {
            tll.to(bgs[i], { opacity: 0, duration: 1, ease: "none" }, timeLabel);
            tll.to(bgs[i + 1], { opacity: 1, duration: 1, ease: "none" }, timeLabel);
        }
    }
}









