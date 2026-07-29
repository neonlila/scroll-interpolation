const line = document.getElementById("line");
const sectionOne = document.getElementById("sectionOne");
const sectionTwo = document.getElementById("sectionTwo");

// Motion & Scroll physics variables
let targetX = window.innerWidth / 2;
let currentX = window.innerWidth / 2;
let targetScrollProgress = 0;
let currentScrollProgress = 0;

let stopTimer = null;
const IDLE_TIMEOUT = 300;

// Linear Interpolation
const lerp = (start, end, factor) => start + (end - start) * factor;

// 1. Mouse movement tracking
sectionOne.addEventListener("mousemove", (e) => {
  // Only track cursor coordinates when near top section
  if (currentScrollProgress < 0.95) {
    targetX = e.clientX;
  }

  line.classList.add("moving");

  clearTimeout(stopTimer);
  stopTimer = setTimeout(() => {
    line.classList.remove("moving");
  }, IDLE_TIMEOUT);
});

sectionOne.addEventListener("mouseleave", () => {
  clearTimeout(stopTimer);
  line.classList.remove("moving");
});

// 2. Calculate continuous scroll progress (0.0 to 1.0)
function updateScrollProgress() {
  const scrollY = window.scrollY || window.pageYOffset;
  const startScroll = 0;
  // Progress hits 1.0 when bottom of sectionTwo enters viewport fully
  const maxScroll = sectionTwo.offsetTop;

  const rawProgress = scrollY / maxScroll;
  // Clamp between 0.0 and 1.0
  targetScrollProgress = Math.min(Math.max(rawProgress, 0), 1);
}

window.addEventListener("scroll", updateScrollProgress);
window.addEventListener("resize", updateScrollProgress);

// 3. Render loop blending cursor physics & scroll physics
function animate() {
  // Smoothly interpolate current scroll progress
  currentScrollProgress = lerp(
    currentScrollProgress,
    targetScrollProgress,
    0.07,
  );

  // Smoothly interpolate mouse position
  currentX = lerp(currentX, targetX, 0.08);

  // Interpolate X position from mouse X toward screen center (50vw) as user scrolls
  const screenCenterX = window.innerWidth / 2;
  const interpolatedX = lerp(currentX, screenCenterX, currentScrollProgress);

  // Calculate width expansion:
  // Base width is either 80px (if moving) or 2px, scaling up to 100vw based on scroll
  const isMoving = line.classList.contains("moving");
  const baseWidth = isMoving ? 80 : 2;
  const interpolatedWidth = lerp(
    baseWidth,
    window.innerWidth,
    currentScrollProgress,
  );

  // Apply opacity transition
  const interpolatedOpacity = lerp(
    isMoving ? 1 : 0.3,
    1,
    currentScrollProgress,
  );

  // Apply continuous hardware-accelerated transforms
  line.style.transform = `translate3d(${interpolatedX}px, 0, 0) translateX(-50%)`;
  line.style.width = `${interpolatedWidth}px`;
  line.style.opacity = interpolatedOpacity;

  // When fully expanded (progress > 0.8), disable mix-blend-mode for solid fill
  if (currentScrollProgress > 0.8) {
    line.style.mixBlendMode = "normal";
  } else if (isMoving) {
    // change here - mix-blend-mode
    line.style.mixBlendMode = "difference";
  }

  requestAnimationFrame(animate);
}

animate();
