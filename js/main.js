// Setup GSAP
gsap.registerPlugin(ScrollTrigger);

// =========================================================================
// SMOOTH SCROLLING (LENIS)
// =========================================================================
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

lenis.on('scroll', ScrollTrigger.update);
lenis.on('scroll', (e) => {
    // Scroll Progress Bar
    const progress = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    gsap.set('.scroll-progress-bar', { width: `${progress}%` });
    
    // Sticky Navbar style
    if(window.scrollY > 50) {
        document.querySelector('.navbar').classList.add('scrolled');
    } else {
        document.querySelector('.navbar').classList.remove('scrolled');
    }
});

gsap.ticker.add((time)=>{
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// =========================================================================
// CUSTOM CURSOR & MAGNETIC EFFECT
// =========================================================================
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
const cursorWrapper = document.querySelector('.cursor');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorDotX = mouseX;
let cursorDotY = mouseY;
let cursorRingX = mouseX;
let cursorRingY = mouseY;

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

const renderCursor = () => {
    // Fast ease for dot
    cursorDotX += (mouseX - cursorDotX) * 0.5;
    cursorDotY += (mouseY - cursorDotY) * 0.5;
    
    // Slower ease for ring
    cursorRingX += (mouseX - cursorRingX) * 0.15;
    cursorRingY += (mouseY - cursorRingY) * 0.15;
    
    gsap.set(cursorDot, { x: cursorDotX, y: cursorDotY });
    gsap.set(cursorRing, { x: cursorRingX, y: cursorRingY });
    
    requestAnimationFrame(renderCursor);
};
requestAnimationFrame(renderCursor);

// Hover states
const interactiveEls = document.querySelectorAll('a, button, input, textarea, [data-magnetic-text]');
interactiveEls.forEach(el => {
    el.addEventListener('mouseenter', () => cursorWrapper.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorWrapper.classList.remove('hovering'));
});

// Magnetic Elements
const magneticElements = document.querySelectorAll('.magnetic');
magneticElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const bounds = el.getBoundingClientRect();
        const strength = el.dataset.strength ? parseInt(el.dataset.strength) : 20;
        
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        
        const distX = e.clientX - centerX;
        const distY = e.clientY - centerY;
        
        gsap.to(el, {
            x: (distX / bounds.width) * strength,
            y: (distY / bounds.height) * strength,
            duration: 0.6,
            ease: "power3.out"
        });
        
        // If it contains magnetic text, move it slightly more for parallax
        const text = el.querySelector('[data-magnetic-text]');
        if (text) {
            gsap.to(text, {
                x: (distX / bounds.width) * (strength * 0.5),
                y: (distY / bounds.height) * (strength * 0.5),
                duration: 0.6,
                ease: "power3.out"
            });
        }
    });

    el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.3)" });
        const text = el.querySelector('[data-magnetic-text]');
        if(text) {
            gsap.to(text, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.3)" });
        }
    });
});

// =========================================================================
// TEXT SPLITTING LOGIC
// =========================================================================
const splitChars = (element) => {
    const text = element.innerText;
    element.innerHTML = '';
    const words = text.split(' ');
    
    words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('div');
        wordSpan.style.display = 'inline-block';
        wordSpan.style.overflow = 'hidden';
        wordSpan.style.verticalAlign = 'top';
        wordSpan.classList.add('word');
        
        [...word].forEach(char => {
            const charSpan = document.createElement('div');
            charSpan.style.display = 'inline-block';
            charSpan.innerText = char;
            charSpan.classList.add('char');
            wordSpan.appendChild(charSpan);
        });
        
        element.appendChild(wordSpan);
        // Add space between words unless it's the last word
        if (wordIndex < words.length - 1) {
            const space = document.createElement('div');
            space.style.display = 'inline-block';
            space.innerHTML = '&nbsp;';
            element.appendChild(space);
        }
    });
    return element.querySelectorAll('.char');
};

// =========================================================================
// HERO INTERACTIONS & ANIMATIONS (BOLD AGGRESSIVE IDENTITY)
// =========================================================================
const heroTitleContainers = document.querySelectorAll('.hero-title .line-inner');
let allHeroChars = [];

heroTitleContainers.forEach(container => {
    const chars = splitChars(container);
    allHeroChars = [...allHeroChars, ...chars];
});

// Load Animation Timeline
const tlLoad = gsap.timeline({ defaults: { ease: "expo.out" } });

tlLoad.fromTo('.badge-wrapper div', 
    { y: '100%' }, 
    { y: '0%', duration: 1.5, delay: 0.2 }
)
.fromTo(allHeroChars, 
    { y: '110%', rotateZ: 20 }, 
    { y: '0%', rotateZ: 0, duration: 1.5, stagger: 0.03 }, 
    "-=1"
)
.fromTo('.hero-cta-wrapper a', 
    { y: '100%' }, 
    { y: '0%', duration: 1.5 }, 
    "-=1.2"
)
.fromTo('.navbar', 
    { y: -100, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 1.5 }, 
    "-=1.5"
)
.fromTo('.scroll-line-progress',
    { y: '-100%' },
    { y: '100%', duration: 1.5, repeat: -1, ease: 'linear' },
    "-=1"
);

// Hero Mouse Distortion / Wave Effect
const heroSection = document.getElementById('hero');

heroSection.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const normX = (clientX - centerX) / centerX;
    const normY = (clientY - centerY) / centerY;

    allHeroChars.forEach((char, i) => {
        // Deep sine wave distortion prioritizing center proximity
        const bounds = char.getBoundingClientRect();
        const charCenterX = bounds.left + bounds.width / 2;
        const charCenterY = bounds.top + bounds.height / 2;
        
        const distToMouseX = clientX - charCenterX;
        const distToMouseY = clientY - charCenterY;
        const distance = Math.sqrt(distToMouseX*distToMouseX + distToMouseY*distToMouseY);
        
        // Only react strongly if mouse is reasonably close
        const maxDist = 400;
        let power = 0;
        if(distance < maxDist) {
            power = 1 - (distance / maxDist); // 1 at center, 0 at maxDist
        }

        const waveX = Math.sin((i * 0.2) + (Date.now() * 0.005)) * 10 * power;
        const waveY = Math.cos((i * 0.3) + (Date.now() * 0.005)) * 10 * power;
        const depth = (Math.sin(i * 0.5) * 0.5 + 0.5) * 40 * power; 
        
        // Add magnetic pull to mouse
        const magnetX = (distToMouseX * 0.1) * power;
        const magnetY = (distToMouseY * 0.1) * power;

        gsap.to(char, {
            x: (normX * depth) + waveX + magnetX,
            y: (normY * depth) + waveY + magnetY,
            rotateY: normX * 20 * power,
            rotateX: -normY * 20 * power,
            duration: 0.5,
            ease: "power2.out"
        });
    });
});

heroSection.addEventListener('mouseleave', () => {
    gsap.to(allHeroChars, {
        x: 0, y: 0, rotateX: 0, rotateY: 0,
        duration: 1.5,
        ease: "elastic.out(1, 0.4)"
    });
});

// Aggressive Explosion/Glitch on click
const heroTitle = document.querySelector('.hero-title');
heroTitle.addEventListener('click', () => {
    cursorWrapper.classList.add('hovering');
    
    gsap.to(allHeroChars, {
        scale: () => 1 + Math.random() * 0.5,
        x: () => (Math.random() - 0.5) * 100,
        y: () => (Math.random() - 0.5) * 100,
        rotateZ: () => (Math.random() - 0.5) * 45,
        color: '#FF2D2D',
        textShadow: '0 0 40px #FF2D2D, 0 0 80px #8B0000',
        duration: 0.2,
        ease: "power4.out",
        onComplete: () => {
            gsap.to(allHeroChars, {
                scale: 1, x: 0, y: 0, rotateZ: 0,
                color: '', textShadow: '',
                duration: 1.5,
                ease: "elastic.out(1, 0.3)",
                stagger: { amount: 0.2, from: "random" }
            });
            cursorWrapper.classList.remove('hovering');
        }
    });

    // Flash background
    gsap.fromTo('.canvas-container',
        { opacity: 1, filter: 'brightness(3)' },
        { opacity: 0.6, filter: 'brightness(1)', duration: 1 }
    );
});

// =========================================================================
// SCROLLTRIGGER ANIMATIONS
// =========================================================================
// Global Parallax Elements
const parallaxEls = document.querySelectorAll('.parallax-element');
parallaxEls.forEach(el => {
    const speed = parseFloat(el.dataset.speed || 1);
    gsap.fromTo(el, 
        { y: 0 },
        {
            y: (1 - speed) * -200,
            ease: 'none',
            scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        }
    );
});

// Reveal Text (Lines sliding up)
const revealTexts = document.querySelectorAll('.reveal-text');
revealTexts.forEach(text => {
    gsap.fromTo(text,
        { y: 50, opacity: 0 },
        {
            y: 0, opacity: 1, duration: 1.5, ease: 'expo.out',
            scrollTrigger: {
                trigger: text,
                start: 'top 90%'
            }
        }
    );
});

// Split Chars Section Titles
const splitTitles = document.querySelectorAll('.split-chars');
splitTitles.forEach(title => {
    const chars = splitChars(title);
    gsap.fromTo(chars,
        { y: '100%', rotateX: -90, opacity: 0 },
        {
            y: '0%', rotateX: 0, opacity: 1, duration: 1.5, stagger: 0.02, ease: 'expo.out',
            scrollTrigger: {
                trigger: title,
                start: 'top 85%'
            }
        }
    );
});

// Skills population & animation
const skillsData = [
    'HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'WebGL', 'Three.js', 
    'React.js', 'Next.js', 'GSAP', 'GLSL Shaders', 'Framer Motion',
    'Locomotive', 'Tailwind', 'UI/UX', 'Node.js'
];
const skillsContainer = document.querySelector('.skills-grid');

if(skillsContainer) {
    skillsData.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-pill magnetic';
        span.dataset.strength = '15';
        span.innerText = skill;
        skillsContainer.appendChild(span);
    });

    // Reattach magnetic events
    document.querySelectorAll('.skill-pill').forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const bounds = el.getBoundingClientRect();
            const strength = 15;
            const distX = e.clientX - (bounds.left + bounds.width / 2);
            const distY = e.clientY - (bounds.top + bounds.height / 2);
            gsap.to(el, { x: (distX / bounds.width) * strength, y: (distY / bounds.height) * strength, duration: 0.4 });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.3)" });
        });
    });

    gsap.fromTo('.skill-pill', 
        { y: 50, opacity: 0, scale: 0.9 },
        {
            y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.05, ease: 'back.out(1.5)',
            scrollTrigger: {
                trigger: skillsContainer,
                start: 'top 80%'
            }
        }
    );
}

// Timeline Scroll Progress
gsap.to('.timeline-progress-bar', {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: {
        trigger: '.timeline',
        start: 'top center',
        end: 'bottom center',
        scrub: true
    }
});

// =========================================================================
// THREE.JS GLOBAL BACKGROUND (Aggressive Red Particle Field)
// =========================================================================
const canvas = document.getElementById('webgl-canvas');
if (canvas) {
    const scene = new THREE.Scene();
    // Add very light red fog
    scene.fog = new THREE.FogExp2('#050505', 0.05);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particle System
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 2000;
    
    const posArray = new Float32Array(particleCount * 3);
    const sizesArray = new Float32Array(particleCount);

    for(let i = 0; i < particleCount * 3; i+=3) {
        // Wider spread for deep field effect
        const x = (Math.random() - 0.5) * 40;
        const y = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        
        posArray[i] = x;
        posArray[i+1] = y;
        posArray[i+2] = z;

        sizesArray[i/3] = Math.random() * 2; // Varying sizes
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particleGeometry.setAttribute('aScale', new THREE.BufferAttribute(sizesArray, 1));

    // Custom Shader Material for aggressive red pulsing particles
    const particleMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor1: { value: new THREE.Color('#FF2D2D') }, // Bright Red
            uColor2: { value: new THREE.Color('#8B0000') }, // Dark Red
            uScrollY: { value: 0 },
            uMouseX: { value: 0 },
            uMouseY: { value: 0 }
        },
        vertexShader: `
            uniform float uTime;
            uniform float uScrollY;
            uniform float uMouseX;
            uniform float uMouseY;
            attribute float aScale;
            varying vec2 vUv;
            varying vec3 vPos;
            
            void main() {
                vPos = position;
                
                vec3 pos = position;
                
                // Active turbulent motion
                pos.y += sin(uTime * 1.5 + pos.x) * 0.3;
                pos.x += cos(uTime * 1.0 + pos.z) * 0.3;
                
                // Repel from mouse slightly
                float dist = distance(vec2(pos.x, pos.y), vec2(uMouseX * 10.0, uMouseY * 10.0));
                if(dist < 5.0) {
                    pos.x += (pos.x - uMouseX * 10.0) * 0.1;
                    pos.y += (pos.y - uMouseY * 10.0) * 0.1;
                }
                
                // React aggressively to scroll
                pos.y += uScrollY * 0.05;
                
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                
                // Size variance & pulsing
                float pulse = sin(uTime * 5.0 + pos.x * 10.0) * 0.5 + 0.5;
                gl_PointSize = (15.0 * aScale + (pulse * 5.0)) * (1.0 / -mvPosition.z);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor1;
            uniform vec3 uColor2;
            varying vec3 vPos;
            
            void main() {
                // Circular particle with sharp core and soft edge
                float dist = distance(gl_PointCoord, vec2(0.5));
                if(dist > 0.5) discard;
                
                float strength = 1.0 - (dist * 2.0);
                // Make core much brighter
                strength = pow(strength, 1.5); 
                
                // Mix colors based on position
                vec3 mixColor = mix(uColor1, uColor2, sin(vPos.y * 0.5) * 0.5 + 0.5);
                
                gl_FragColor = vec4(mixColor, strength * 0.9);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    camera.position.z = 10;

    // Mouse interaction targeting
    let targetX = 0;
    let targetY = 0;

    document.addEventListener('mousemove', (e) => {
        targetX = (e.clientX / window.innerWidth) * 2 - 1;
        targetY = -(e.clientY / window.innerHeight) * 2 + 1;
        
        particleMaterial.uniforms.uMouseX.value = targetX;
        particleMaterial.uniforms.uMouseY.value = targetY;
    });

    const clock = new THREE.Clock();

    const animate = () => {
        const elapsedTime = clock.getElapsedTime();
        
        // Update uniforms
        particleMaterial.uniforms.uTime.value = elapsedTime;
        particleMaterial.uniforms.uScrollY.value = window.scrollY;

        // Smooth rotation based on mouse for the entire system
        particles.rotation.y += (targetX * 0.5 - particles.rotation.y) * 0.05;
        particles.rotation.x += (-targetY * 0.5 - particles.rotation.x) * 0.05;
        
        // Constant slow forward movement
        particles.rotation.z += 0.001;
        particles.rotation.y += 0.002;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
