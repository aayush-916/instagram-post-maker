document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let currentDesign = 1;
    let uploadedImgObj = new Image();
    let logoImgObj = new Image();
    logoImgObj.src = 'logo.png'; 
    let isImageLoaded = false;

    // --- DOM ELEMENTS ---
    const cardElement = document.getElementById('captureArea');
    const tplBtns = document.querySelectorAll('.tpl-btn');
    const advancedSection = document.getElementById('advancedControls');
    const descGroup = document.getElementById('descGroup');
    const sourceGroup = document.getElementById('sourceGroup');
    const highlightHint = document.getElementById('highlightHint');

    // Inputs
    const inputs = {
        postType: document.getElementById('postType'),
        image: document.getElementById('imageInput'),
        headline: document.getElementById('headlineInput'),
        desc: document.getElementById('descInput'),
        source: document.getElementById('sourceInput'),
        // D2 Controls
        fontFamily: document.getElementById('fontFamily'),
        fontSize: document.getElementById('fontSize'),
        bgHeight: document.getElementById('bgHeight'),
        lineGap: document.getElementById('lineGap'),
        imgX: document.getElementById('imgX'),
        imgY: document.getElementById('imgY'),
        textX: document.getElementById('textX'),
        textY: document.getElementById('textY'),
        stripX: document.getElementById('stripX'),
        stripY: document.getElementById('stripY'),
    };

    // Preview Elements
    const preview = {
        img: document.getElementById('previewImage'),
        headline: document.getElementById('previewHeadline'),
        desc: document.getElementById('previewDesc'),
        source: document.getElementById('previewSource'),
        strip: document.getElementById('topStrip'),
        stripText: document.getElementById('previewType'),
        noImg: document.querySelector('.no-image-placeholder')
    };

    // --- 1. TEMPLATE SWITCHER ---
    tplBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tplBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentDesign = parseInt(btn.dataset.design);
            cardElement.className = `news-card design-${currentDesign}`;
            
            // Re-trigger input to refresh view
            inputs.headline.dispatchEvent(new Event('input'));

            if (currentDesign === 1) {
                advancedSection.classList.add('hidden');
                descGroup.classList.remove('hidden'); 
                sourceGroup.classList.remove('hidden');
                highlightHint.style.display = 'none';
                if(inputs.desc.value) preview.desc.classList.remove('hidden');
                if(inputs.source.value) preview.source.classList.remove('hidden');
            } else {
                advancedSection.classList.remove('hidden');
                descGroup.classList.add('hidden'); 
                sourceGroup.classList.add('hidden');
                highlightHint.style.display = 'block';
                preview.desc.classList.add('hidden');
                preview.source.classList.add('hidden');
                // Trigger D2 update immediately to set CSS variables
                updateD2();
            }
        });
    });

    // --- 2. INPUT LISTENERS ---
    inputs.headline.addEventListener('input', (e) => {
        const rawText = e.target.value || "Headline Here";
        if (currentDesign === 1) {
            preview.headline.textContent = rawText.replace(/[{}]/g, "");
        } else {
            const formattedHTML = rawText.replace(/{([^{}]+)}/g, '<span class="hl-text">$1</span>');
            preview.headline.innerHTML = formattedHTML;
        }
    });

    inputs.desc.addEventListener('input', (e) => {
        preview.desc.innerText = e.target.value;
        if(currentDesign === 1 && e.target.value.trim() !== "") preview.desc.classList.remove('hidden');
        else preview.desc.classList.add('hidden');
    });

    inputs.source.addEventListener('input', (e) => {
        preview.source.innerText = "Source: " + e.target.value;
        if(currentDesign === 1 && e.target.value.trim() !== "") preview.source.classList.remove('hidden');
        else preview.source.classList.add('hidden');
    });

    inputs.postType.addEventListener('change', (e) => preview.stripText.innerText = e.target.value);

    inputs.image.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                preview.img.src = ev.target.result;
                preview.img.style.display = 'block';
                preview.noImg.style.display = 'none';
                uploadedImgObj.src = ev.target.result;
                uploadedImgObj.onload = () => isImageLoaded = true;
            };
            reader.readAsDataURL(file);
        }
    });

    // --- DESIGN 2: SYNC CSS VARS ---
    const updateD2 = () => {
        if(currentDesign !== 2) return;
        
        const fontSize = parseInt(inputs.fontSize.value);
        const bgPad = parseInt(inputs.bgHeight.value);
        const gap = parseInt(inputs.lineGap.value);
        
        cardElement.style.setProperty('--font-fam', inputs.fontFamily.value);
        cardElement.style.setProperty('--font-sz', fontSize + 'px');
        cardElement.style.setProperty('--bg-pad', bgPad + 'px');
        
        // CALCULATE LINE HEIGHT PRECISELY
        // Line Height = (Text Height + Top Pad + Bottom Pad + Gap) / Text Height
        const lineHeightRatio = (fontSize + (bgPad * 2) + gap) / fontSize;
        cardElement.style.setProperty('--line-height', lineHeightRatio);

        cardElement.style.setProperty('--img-x', `${inputs.imgX.value}px`);
        cardElement.style.setProperty('--img-y', `${inputs.imgY.value}px`);
        cardElement.style.setProperty('--text-x', `${inputs.textX.value}px`);
        cardElement.style.setProperty('--text-y', `${inputs.textY.value}px`);
        cardElement.style.setProperty('--strip-x', `${inputs.stripX.value}px`);
        cardElement.style.setProperty('--strip-y', `${inputs.stripY.value}px`);
    };

    [inputs.fontFamily, inputs.fontSize, inputs.bgHeight, inputs.lineGap,
     inputs.imgX, inputs.imgY, inputs.textX, inputs.textY, 
     inputs.stripX, inputs.stripY].forEach(el => el.addEventListener('input', updateD2));

    // Colors
    const textColorBtns = document.querySelectorAll('#textColorOptions .color-btn');
    const highlightColorBtns = document.querySelectorAll('#highlightColorOptions .color-btn');
    const textBgBtns = document.querySelectorAll('#textBgOptions .color-btn');

    function updateColors(textColor, textBg, highColor) {
        textColorBtns.forEach(b => b.classList.toggle('active', b.dataset.color === textColor));
        textBgBtns.forEach(b => b.classList.toggle('active', b.dataset.color === textBg));
        highlightColorBtns.forEach(b => b.classList.toggle('active', b.dataset.color === highColor));

        cardElement.style.setProperty('--text-color', textColor);
        cardElement.style.setProperty('--text-bg', textBg);
        cardElement.style.setProperty('--hl-color', highColor);
    }
    
    // Init default colors
    if(document.querySelector('#textColorOptions .active')) {
        updateColors(
            document.querySelector('#textColorOptions .active').dataset.color,
            document.querySelector('#textBgOptions .active').dataset.color,
            document.querySelector('#highlightColorOptions .active').dataset.color
        );
    }

    textColorBtns.forEach(btn => btn.addEventListener('click', () => {
        const bg = document.querySelector('#textBgOptions .active').dataset.color;
        const hl = document.querySelector('#highlightColorOptions .active').dataset.color;
        updateColors(btn.dataset.color, bg, hl);
    }));

    textBgBtns.forEach(btn => btn.addEventListener('click', () => {
        const col = document.querySelector('#textColorOptions .active').dataset.color;
        const hl = document.querySelector('#highlightColorOptions .active').dataset.color;
        updateColors(col, btn.dataset.color, hl);
    }));

    highlightColorBtns.forEach(btn => btn.addEventListener('click', () => {
        const col = document.querySelector('#textColorOptions .active').dataset.color;
        const bg = document.querySelector('#textBgOptions .active').dataset.color;
        updateColors(col, bg, btn.dataset.color);
    }));


    // --- 3. DOWNLOAD / CANVAS GENERATION ---
    document.getElementById('downloadBtn').addEventListener('click', generateCanvas);

    function generateCanvas() {
        const canvas = document.getElementById('renderCanvas');
        const ctx = canvas.getContext('2d');
        const W = 1080, H = 1080;

        ctx.fillStyle = '#1C1C1C';
        ctx.fillRect(0, 0, W, H);

        if (currentDesign === 1) {
            // === RENDER DESIGN 1 ===
            if (isImageLoaded) drawImageCover(ctx, uploadedImgObj, 0, 0, W, H);

            const grad = ctx.createLinearGradient(0, H/2, 0, H);
            grad.addColorStop(0, "rgba(0,0,0,0)");
            grad.addColorStop(1, "rgba(0,0,0,0.9)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            drawTopStrip(ctx, 40, 40);
            drawLogo(ctx);
            drawBottomBar(ctx);

            let cursorY = 960;
            const startX = 40;
            
            const srcTxt = inputs.source.value.trim();
            if(srcTxt) {
                ctx.fillStyle = '#FFC107'; ctx.font = '600 24px Arial';
                ctx.fillText("SOURCE: " + srcTxt.toUpperCase(), startX, cursorY);
                cursorY -= 40;
            }

            const descTxt = inputs.desc.value.trim();
            if(descTxt) {
                ctx.fillStyle = '#DDDDDD'; ctx.font = '400 32px Arial';
                const lines = getLines(ctx, descTxt, 1000);
                for(let i=lines.length-1; i>=0; i--) {
                    ctx.fillText(lines[i], startX, cursorY);
                    cursorY -= 45;
                }
                cursorY -= 20;
            }

            ctx.font = '700 70px Arial';
            ctx.fillStyle = '#FFFFFF';
            drawWrappedText(ctx, inputs.headline.value.replace(/[{}]/g, "") || "Headline", startX, cursorY, 1000, 70);
        } 
        else if (currentDesign === 2) {
            // === RENDER DESIGN 2 ===
            const imgX = parseInt(inputs.imgX.value);
            const imgY = parseInt(inputs.imgY.value);
            const txtX = parseInt(inputs.textX.value);
            const txtY = parseInt(inputs.textY.value);
            const strX = parseInt(inputs.stripX.value);
            const strY = parseInt(inputs.stripY.value);
            
            const fontName = inputs.fontFamily.value;
            const fontSize = parseInt(inputs.fontSize.value);
            const bgPad = parseInt(inputs.bgHeight.value);
            const gap = parseInt(inputs.lineGap.value);
            
            const textColor = document.querySelector('#textColorOptions .active').dataset.color;
            const hlColor = document.querySelector('#highlightColorOptions .active').dataset.color;
            const textBg = document.querySelector('#textBgOptions .active').dataset.color;

            if (isImageLoaded) drawImageCover(ctx, uploadedImgObj, imgX, imgY, W, H);

            const grad = ctx.createLinearGradient(0, H - 400, 0, H);
            grad.addColorStop(0, "rgba(0,0,0,0)");
            grad.addColorStop(1, "rgba(0,0,0,0.8)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            drawTopStrip(ctx, 40 + strX, 40 + strY);
            drawLogo(ctx);
            drawBottomBar(ctx);

            let cursorY = 960 + txtY;
            const startX = 40 + txtX;
            ctx.font = `700 ${fontSize}px ${fontName}`;
            
            drawAdvancedText(ctx, inputs.headline.value, startX, cursorY, 1000, fontSize, textColor, textBg, bgPad, hlColor, gap);
        }

        const link = document.createElement('a');
        link.download = `khabar-pinch-d${currentDesign}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        link.click();
    }

    // --- HELPERS ---
    function drawTopStrip(ctx, x, y) {
        ctx.fillStyle = '#D32F2F';
        const text = inputs.postType.value.toUpperCase();
        ctx.font = '800 32px Arial';
        const w = ctx.measureText(text).width + 80;
        ctx.fillRect(x, y, w, 70);
        ctx.fillStyle = '#fff';
        ctx.fillText(text, x + 40, y + 47);
    }

    function drawBottomBar(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 1000, 1080, 80);
        ctx.fillStyle = '#D32F2F';
        ctx.fillRect(0, 1000, 1080, 5);
        ctx.fillStyle = '#1C1C1C';
        ctx.font = '700 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText("www.khabarpinch.com", 40, 1050);
        ctx.fillStyle = '#555'; ctx.textAlign = 'center';
        ctx.fillText("FOLLOW US", 600, 1050); ctx.textAlign = 'left';

        const icons = [document.getElementById('iconYT'), document.getElementById('iconIG'), document.getElementById('iconFB'), document.getElementById('iconX')];
        let ix = 1080 - 90;
        icons.reverse().forEach(img => {
            if(img.complete) ctx.drawImage(img, ix, 1015, 50, 50);
            ix -= 75;
        });
    }

    function drawLogo(ctx) {
        if(logoImgObj.complete && logoImgObj.naturalWidth > 0) {
            const maxW = 180, maxH = 90;
            const r = Math.min(maxW/logoImgObj.width, maxH/logoImgObj.height);
            const w = logoImgObj.width * r;
            const h = logoImgObj.height * r;
            ctx.drawImage(logoImgObj, 1080 - 220, 40, w, h);
        }
    }

    function drawImageCover(ctx, img, x, y, w, h) {
        const ratio = Math.max(w / img.width, h / img.height);
        const nw = img.width * ratio;
        const nh = img.height * ratio;
        const cx = (w - nw) / 2 + x;
        const cy = (h - nh) / 2 + y;
        ctx.drawImage(img, cx, cy, nw, nh);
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

    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
        const lines = getLines(ctx, text, maxWidth);
        lines.reverse().forEach(l => {
            ctx.fillText(l, x, y);
            y -= (lineHeight + 15);
        });
    }

    // --- UPDATED ADVANCED TEXT FUNCTION ---
    function drawAdvancedText(ctx, rawText, x, y, maxWidth, fontSize, color, bg, pad, hlColor, gap) {
        // 1. Regex split
        const parts = rawText.split(/({[^{}]+})/g); 
        let wordsObj = [];
        
        parts.forEach(part => {
            let isHighlight = false;
            let cleanPart = part;
            if (part.startsWith('{') && part.endsWith('}')) {
                isHighlight = true;
                cleanPart = part.slice(1, -1);
            }
            const subWords = cleanPart.split(' ');
            subWords.forEach((w) => {
                if(w !== "") wordsObj.push({ text: w, highlight: isHighlight });
            });
        });

        // 2. Build lines
        let lines = [];
        let currentLine = [];
        let currentLineWidth = 0;
        const spaceWidth = ctx.measureText(" ").width;

        wordsObj.forEach(wordObj => {
            const wordW = ctx.measureText(wordObj.text).width;
            if (currentLineWidth + wordW > maxWidth && currentLine.length > 0) {
                lines.push(currentLine);
                currentLine = [wordObj];
                currentLineWidth = wordW + spaceWidth;
            } else {
                currentLine.push(wordObj);
                currentLineWidth += wordW + spaceWidth;
            }
        });
        if(currentLine.length > 0) lines.push(currentLine);

        // 3. Draw Lines Bottom Up
        // We need to calculate height of each line block
        // Block Height = FontSize + TopPad + BottomPad
        // Move Up Amount = Block Height + Gap
        const blockHeight = fontSize + (pad * 2);
        
        lines.reverse().forEach(line => {
            // Draw Background Box
            if (bg !== 'transparent') {
                let totalW = 0;
                line.forEach(w => totalW += ctx.measureText(w.text).width + spaceWidth);
                totalW -= spaceWidth;
                
                // Draw rect centered vertically on the text baseline roughly
                // Box Top = y - fontSize - pad
                // Box Height = fontSize + 2*pad
                ctx.fillStyle = bg;
                // Note: We use y - fontSize as the "top" of the text, then subtract pad for box top
                // Then add slight offset (0.2 * fontSize) because font baseline isn't bottom of descender
                ctx.fillRect(x - 5, y - fontSize - pad + (fontSize*0.1), totalW + 10, blockHeight);
            }

            // Draw Words
            let cursorX = x;
            line.forEach(wordObj => {
                ctx.fillStyle = wordObj.highlight ? hlColor : color;
                ctx.fillText(wordObj.text, cursorX, y);
                cursorX += ctx.measureText(wordObj.text).width + spaceWidth;
            });

            // Move Up for next line
            y -= (blockHeight + gap); 
        });
    }
});