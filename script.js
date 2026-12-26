const palette = document.getElementById("palette");
const generateBtn = document.getElementById("generateBtn");
const toast = document.getElementById("toast");

const colourCount = 5;

let toastTimer;

// Store colour and lock information
const colours = Array.from({ length: colourCount }, () => ({
    hex: "",
    locked: false
}));

// Generate a random HEX colour
function generateRandomColour() {
    const letters = "0123456789ABCDEF";
    let colour = "#";

    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * 16);
        colour += letters[randomIndex];
    }

    return colour;
}

// Convert HEX to RGB
function hexToRGB(hex) {
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);

    return `rgb(${r}, ${g}, ${b})`;
}

// Select readable text colour
function getTextColour(hex) {
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);

    const channels = [r, g, b].map(value => {
        const v = value / 255;

        return v <= 0.04045
            ? v / 12.92
            : Math.pow((v + 0.055) / 1.055, 2.4);
    });

    const luminance =
        0.2126 * channels[0] +
        0.7152 * channels[1] +
        0.0722 * channels[2];

    return luminance > 0.179 ? "#000000" : "#FFFFFF";
}

// Display notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

// Copy colour code
async function copyColour(code) {
    try {
        await navigator.clipboard.writeText(code);
        showToast(`${code} copied!`);
    } catch (error) {
        // Fallback for browsers without clipboard access
        const textarea = document.createElement("textarea");

        textarea.value = code;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);
        textarea.select();

        const copied = document.execCommand("copy");
        textarea.remove();

        showToast(copied ? `${code} copied!` : "Copy failed.");
    }
}

// Display colour palette
function renderPalette() {
    palette.innerHTML = "";

    colours.forEach((colour, index) => {
        const card = document.createElement("div");
        const rgb = hexToRGB(colour.hex);

        card.className = "colour-card";
        card.style.backgroundColor = colour.hex;
        card.style.color = getTextColour(colour.hex);

        card.innerHTML = `
            <div class="colour-info">
                <div class="hex-code">${colour.hex}</div>
                <div class="rgb-code">${rgb}</div>
            </div>

            <div class="controls">
                <button class="copy-hex"
                        title="Copy HEX code">
                    <i class="fa-solid fa-copy"></i>
                    HEX
                </button>

                <button class="copy-rgb"
                        title="Copy RGB code">
                    <i class="fa-solid fa-copy"></i>
                    RGB
                </button>

                <button class="lock-btn
                        ${colour.locked ? "locked" : ""}"
                        title="${colour.locked ? "Unlock" : "Lock"} colour"
                        aria-pressed="${colour.locked}">
                    <i class="fa-solid
                        ${colour.locked
                            ? "fa-lock"
                            : "fa-lock-open"}">
                    </i>
                </button>
            </div>
        `;

        // Copy HEX
        card.querySelector(".copy-hex")
            .addEventListener("click", () => {
                copyColour(colour.hex);
            });

        // Copy RGB
        card.querySelector(".copy-rgb")
            .addEventListener("click", () => {
                copyColour(rgb);
            });

        // Lock and unlock colour
        card.querySelector(".lock-btn")
            .addEventListener("click", event => {
                colours[index].locked =
                    !colours[index].locked;

                const button = event.currentTarget;
                const locked = colours[index].locked;

                button.classList.toggle("locked", locked);
                button.setAttribute("aria-pressed", locked);
                button.title = locked
                    ? "Unlock colour"
                    : "Lock colour";

                button.innerHTML = `
                    <i class="fa-solid
                        ${locked ? "fa-lock" : "fa-lock-open"}">
                    </i>
                `;
            });

        palette.appendChild(card);
    });
}

// Generate new palette
function generatePalette() {
    colours.forEach(colour => {
        if (!colour.locked) {
            colour.hex = generateRandomColour();
        }
    });

    renderPalette();
}

// Generate button
generateBtn.addEventListener("click", generatePalette);

// Generate using Spacebar
document.addEventListener("keydown", event => {
    if (
        event.code === "Space" &&
        !event.repeat &&
        event.target.tagName !== "BUTTON"
    ) {
        event.preventDefault();
        generatePalette();
    }
});

// Generate palette on page load
generatePalette();