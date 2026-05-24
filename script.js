const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
const loader = document.getElementById('loader');

// Set canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const frameCount = 156;
const images = [];
let loadedImages = 0;

// Preload images
for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    const frameNumber = i.toString().padStart(3, '0');
    img.src = `ezgif-frame-${frameNumber}.jpg`;
    img.onload = () => {
        loadedImages++;
        if (loadedImages === frameCount) {
            initAnimation();
        }
    };
    images.push(img);
}

// Variables for smooth scrolling animation
let currentFrame = 0;
let targetFrame = 0;

function initAnimation() {
    // Hide loader
    loader.style.opacity = '0';
    setTimeout(() => {
        loader.style.visibility = 'hidden';
    }, 1000);

    // Initial draw
    drawFrame(0);

    // Start animation loop
    requestAnimationFrame(loop);
}

function drawFrame(index) {
    if (!images[index]) return;
    
    const img = images[index];
    // Responsive scaling: 
    // On mobile (tall screens), we want to 'cover' so it's not a tiny horizontal strip.
    // On desktop (wide screens), we want to 'contain' so it doesn't zoom in too much and crop the top/bottom splash.
    let scale;
    if (window.innerWidth <= 768) {
        scale = Math.max(canvas.width / img.width, canvas.height / img.height);
    } else {
        scale = Math.min(canvas.width / img.width, canvas.height / img.height);
    }
    
    const drawWidth = img.width * scale;
    const drawHeight = img.height * scale;
    
    const offsetX = (canvas.width - drawWidth) / 2;
    const offsetY = (canvas.height - drawHeight) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

function updateFrame() {
    // Calculate target frame based on scroll position
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    // Prevent division by zero
    if (maxScroll <= 0) return;
    
    const scrollFraction = window.scrollY / maxScroll;
    
    // Clamp fraction between 0 and 1
    const clampedFraction = Math.max(0, Math.min(1, scrollFraction));
    
    targetFrame = clampedFraction * (frameCount - 1);
    
    // Smooth interpolation (inertia)
    currentFrame += (targetFrame - currentFrame) * 0.08;
    
    const frameToDraw = Math.round(currentFrame);
    
    // Only redraw if the frame changes or we are just starting
    drawFrame(Math.min(frameCount - 1, Math.max(0, frameToDraw)));
}

function loop() {
    updateFrame();
    requestAnimationFrame(loop);
}

// Force update on mobile scroll events to prevent freezing while swiping
window.addEventListener('scroll', updateFrame, { passive: true });
window.addEventListener('touchmove', updateFrame, { passive: true });

// Intersection Observer for CSS Fade-in Animations
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-up').forEach(element => {
    observer.observe(element);
});

// Mobile menu toggle
const hamburger = document.querySelector('.hamburger');
const navbar = document.querySelector('.navbar');
const navLinksItems = document.querySelectorAll('.nav-links a');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navbar.classList.toggle('active');
    });

    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('active');
        });
    });
}
