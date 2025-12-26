document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const postTypeInput = document.getElementById('postType');
    const imageInput = document.getElementById('imageInput');
    const headlineInput = document.getElementById('headlineInput');
    const descInput = document.getElementById('descInput');
    const sourceInput = document.getElementById('sourceInput');
    const downloadBtn = document.getElementById('downloadBtn');

    // Preview Elements
    const previewType = document.getElementById('previewType');
    const previewImage = document.getElementById('previewImage');
    const previewHeadline = document.getElementById('previewHeadline');
    const previewDesc = document.getElementById('previewDesc');
    const previewSource = document.getElementById('previewSource');
    const noImageText = document.querySelector('.no-image-placeholder');

    // --- FIX 1: PRE-LOAD LOGO FOR CANVAS ---
    // We create a specific image object for the logo to ensure it is ready for the canvas
    const canvasLogo = new Image();
    canvasLogo.src = 'logo.png'; // Make sure this matches your file name exactly
    // ---------------------------------------

    // Global Image Object for Main Upload
    let uploadedImgObj = new Image();
    let isImageLoaded = false;

    // --- EVENT LISTENERS (Standard Logic) ---
    postTypeInput.addEventListener('change', (e) => {
        previewType.textContent = e.target.value;
    });

    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                previewImage.src = event.target.result;
                previewImage.style.display = 'block';
                noImageText.style.display = 'none';
                
                uploadedImgObj.src = event.target.result;
                uploadedImgObj.onload = () => { isImageLoaded = true; };
            }
            reader.readAsDataURL(file);
        }
    });

    headlineInput.addEventListener('input', (e) => {
        previewHeadline.textContent = e.target.value || "Headline Will Appear Here";
    });

    descInput.addEventListener('input', (e) => {
        if(e.target.value.trim() !== "") {
            previewDesc.textContent = e.target.value;
            previewDesc.classList.remove('hidden');
        } else {
            previewDesc.classList.add('hidden');
        }
    });

    sourceInput.addEventListener('input', (e) => {
        if(e.target.value.trim() !== "") {
            previewSource.textContent = "Source: " + e.target.value;
            previewSource.classList.remove('hidden');
        } else {
            previewSource.classList.add('hidden');
        }
    });

    // --- DOWNLOAD FUNCTIONALITY ---
    downloadBtn.addEventListener('click', () => {
        generateCanvas();
    });

    function generateCanvas() {
        const canvas = document.getElementById('renderCanvas');
        const ctx = canvas.getContext('2d');

        // 1. Clear Canvas
        ctx.fillStyle = '#1C1C1C';
        ctx.fillRect(0, 0, 1080, 1080);

        // 2. Draw Main Image
        if (isImageLoaded) {
            drawImageProp(ctx, uploadedImgObj, 0, 0, 1080, 1080);
        }

        // 3. Draw Gradient Overlay
        const gradient = ctx.createLinearGradient(0, 500, 0, 1080);
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(0.6, "rgba(0,0,0,0.6)");
        gradient.addColorStop(1, "rgba(0,0,0,0.95)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1080, 1080);

        // 4. Draw Top Strip
        ctx.fillStyle = '#D32F2F'; 
        const stripY = 40;
        ctx.font = '800 32px Arial';
        const typeText = postTypeInput.value.toUpperCase();
        const textWidth = ctx.measureText(typeText).width;
        ctx.fillRect(0, stripY, textWidth + 100, 70);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(typeText, 40, stripY + 47);

        // --- FIX 1 (CONT): DRAW LOGO ROBUSTLY ---
        // We use the pre-loaded 'canvasLogo' object here
        if (canvasLogo.complete && canvasLogo.naturalHeight !== 0) {
            const logoW = 180;
            const logoH = 90;
            const logoX = 1080 - 40 - logoW;
            const logoY = 40;

            // Maintain Aspect Ratio logic
            const hRatio = logoW / canvasLogo.naturalWidth;
            const vRatio = logoH / canvasLogo.naturalHeight;
            const ratio = Math.min(hRatio, vRatio);
            
            const centerShiftX = (logoW - canvasLogo.naturalWidth * ratio) / 2;
            const centerShiftY = (logoH - canvasLogo.naturalHeight * ratio) / 2;

            ctx.drawImage(
                canvasLogo, 
                0, 0, canvasLogo.naturalWidth, canvasLogo.naturalHeight,
                logoX + centerShiftX, logoY + centerShiftY, 
                canvasLogo.naturalWidth * ratio, canvasLogo.naturalHeight * ratio
            );
        } else {
            // Fallback Text if logo fails to load
            ctx.fillStyle = 'white';
            ctx.font = 'bold 30px Arial';
            ctx.fillText("LOGO", 1080 - 150, 100);
        }
        // ----------------------------------------

        // 6. Draw Bottom Bar
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 1000, 1080, 80);
        ctx.fillStyle = '#D32F2F';
        ctx.fillRect(0, 1000, 1080, 5);
        
        ctx.fillStyle = '#1C1C1C';
        ctx.font = '700 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText("www.khabarpinch.netlify.app", 40, 1050);
        
        ctx.fillStyle = '#555555';
        ctx.font = '600 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText("FOLLOW US", 600, 1050);

        // Draw Social Icons
        const iconElements = [
            document.getElementById('iconYT'),
            document.getElementById('iconIG'),
            document.getElementById('iconFB'),
            document.getElementById('iconX')
        ];
        const iconSize = 50; 
        const iconGap = 25;
        const centerY = 1000 + (80 - iconSize) / 2;
        let cursorX = 1080 - 50 - iconSize;

        for(let i = iconElements.length - 1; i >= 0; i--) {
            const img = iconElements[i];
            if (img.complete && img.naturalHeight !== 0) {
                ctx.drawImage(img, cursorX, centerY, iconSize, iconSize);
            }
            cursorX -= (iconSize + iconGap);
        }

        // 7. Draw Content Text
        ctx.textAlign = 'left';
        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        let cursorY = 960; 

        if (sourceInput.value.trim() !== "") {
            ctx.fillStyle = '#FFC107'; 
            ctx.font = '600 20px Arial';
            ctx.fillText("SOURCE: " + sourceInput.value.toUpperCase(), 40, cursorY);
            cursorY -= 40;
        }

        if (descInput.value.trim() !== "") {
            ctx.fillStyle = '#DDDDDD';
            ctx.font = '400 32px Arial';
            const lines = getLines(ctx, descInput.value, 1000);
            for (let i = lines.length - 1; i >= 0; i--) {
                ctx.fillText(lines[i], 40, cursorY);
                cursorY -= 45;
            }
            cursorY -= 20;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 72px Arial';
        const headlineLines = getLines(ctx, headlineInput.value || "Headline", 1000);
        for (let i = headlineLines.length - 1; i >= 0; i--) {
            ctx.fillText(headlineLines[i], 40, cursorY);
            cursorY -= 85;
        }

        // 8. Download
        const link = document.createElement('a');
        link.download = 'khabar-pinch-post.jpg';
        link.href = canvas.toDataURL('image/jpeg', 0.9);
        link.click();
    }

    function getLines(ctx, text, maxWidth) {
        var words = text.split(" ");
        var lines = [];
        var currentLine = words[0];
        for (var i = 1; i < words.length; i++) {
            var word = words[i];
            var width = ctx.measureText(currentLine + " " + word).width;
            if (width < maxWidth) {
                currentLine += " " + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);
        return lines;
    }

    function drawImageProp(ctx, img, x, y, w, h, offsetX, offsetY) {
        if (arguments.length === 2) { x = y = 0; w = ctx.canvas.width; h = ctx.canvas.height; }
        offsetX = typeof offsetX === "number" ? offsetX : 0.5;
        offsetY = typeof offsetY === "number" ? offsetY : 0.5;
        if (offsetX < 0) offsetX = 0; if (offsetY < 0) offsetY = 0; if (offsetX > 1) offsetX = 1; if (offsetY > 1) offsetY = 1;
        var iw = img.width, ih = img.height, r = Math.min(w / iw, h / ih), nw = iw * r, nh = ih * r, cx, cy, cw, ch, ar = 1;
        if (nw < w) ar = w / nw; if (Math.abs(ar - 1) < 1e-14 && nh < h) ar = h / nh;
        nw *= ar; nh *= ar; cw = iw / (nw / w); ch = ih / (nh / h);
        cx = (iw - cw) * offsetX; cy = (ih - ch) * offsetY;
        if (cx < 0) cx = 0; if (cy < 0) cy = 0; if (cw > iw) cw = iw; if (ch > ih) ch = ih;
        ctx.drawImage(img, cx, cy, cw, ch, x, y, w, h);
    }
});