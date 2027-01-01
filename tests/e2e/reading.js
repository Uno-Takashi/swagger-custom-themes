// Runs in the page: what a visitor can read there.
window.reading = (() => {
    const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });

    function rgba(color) {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
        return [red, green, blue, alpha / 255];
    }
    const mix = (front, back, share) =>
        back.map((value, index) => front[index] * share + value * (1 - share));

    function luminance(color) {
        const [red, green, blue] = color.map(channel => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    }

    const ratio = (...colors) => {
        const [dark, light] = colors.map(luminance).toSorted((a, b) => a - b);
        return (light + 0.05) / (dark + 0.05);
    };

    function isLarge(element) {
        const { fontSize, fontWeight } = getComputedStyle(element);
        return parseFloat(fontSize) >= (fontWeight >= 700 ? 18.66 : 24);
    }

    // What opens above a page and may cover it
    const OPEN = ".dropdown-menu, .modal, .modal-backdrop, .tooltip, .dialog-ux";
    const OFF = ".disabled, :disabled, [aria-disabled=true]";
    const describe = element => element.cloneNode().outerHTML.slice(0, 120);

    function textsIn(element) {
        const nodes = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const { data, parentElement } = walker.currentNode;
            if (data.trim() && !parentElement.closest("script, style, template, noscript, select, textarea"))
                nodes.push(walker.currentNode);
        }
        return nodes;
    }

    function linesOf(node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getClientRects();
    }

    // Scrolls to an element and gives the place of its first line
    function reach(element, text) {
        const line = () => (text ? linesOf(text)[0] : element.getBoundingClientRect());
        element.scrollIntoView({ block: "center", inline: "start", behavior: "instant" });
        if (line()?.y < 0) element.scrollIntoView({ block: "start", inline: "start", behavior: "instant" });
        return line();
    }

    // The start of the first line of a text, or of what a field says
    function placeOf(element) {
        const [text] = textsIn(element);
        const box = reach(element, text);
        if (!box) return null;
        const { paddingLeft, fontSize } = getComputedStyle(element);
        const start = text || /submit|button/.test(element.type) ? 0 : parseFloat(paddingLeft);
        const middle = box.y + box.height / 2;
        const place = { x: box.x + start, width: Math.max(Math.min(box.width - 2 * start, 60), 1) };
        const isCovered = [1, place.width - 1].some(way => {
            const top = document.elementFromPoint(place.x + way, middle);
            return !top || !(element.contains(top) || top.contains(element));
        });
        return isCovered
            ? null
            : { ...place, y: middle - parseFloat(fontSize) / 2, height: parseFloat(fontSize) };
    }

    async function pixels(picture) {
        const bitmap = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${picture}`)).blob()
        );
        const paper = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d");
        paper.drawImage(bitmap, 0, 0);
        const { data } = paper.getImageData(0, 0, bitmap.width, bitmap.height);
        return Array.from({ length: data.length / 4 }, (_, index) =>
            [0, 1, 2].map(channel => data[index * 4 + channel])
        );
    }

    // The worst contrast of a text to a picture of what is behind it, as WCAG 2 counts it
    async function measure(element, pseudo, picture) {
        const own = getComputedStyle(element, pseudo);
        let opacity = pseudo ? Number(own.opacity) : 1;
        for (let node = element; node; node = node.parentElement) opacity *= getComputedStyle(node).opacity;
        const [red, green, blue, alpha] = rgba(own.color);
        const found = (await pixels(picture)).map(back =>
            ratio(mix([red, green, blue], back, alpha * opacity), back)
        );
        return found.toSorted((a, b) => a - b)[Math.floor(found.length / 20)];
    }

    // What a visitor sees of a field: some kits draw their checkboxes next to them
    function faceOf(field) {
        const next = /checkbox|radio/.test(field.type) && field.nextElementSibling;
        return next && !/^(none|normal)$/.test(getComputedStyle(next, "::before").content) ? next : field;
    }

    // A text or a field
    function trouble(node) {
        const isText = node instanceof Text;
        const element = isText ? node.parentElement : node;
        const isShown = element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        if (!isShown || (isText && !linesOf(node).length) || element.offsetWidth === 1) return "hidden";
        if (isText ? parseFloat(getComputedStyle(element).fontSize) < 9 : element.offsetHeight < 9)
            return "tiny";
        const box = reach(element, isText && node);
        const start = box.x + Math.min(box.width, 20) / 2;
        const ends = isText ? [start] : [start, box.right - Math.min(box.width, 20) / 2];
        return ends.map(x => troubleAt(element, x, box.y + box.height / 2)).find(Boolean) ?? "";
    }

    function troubleAt(element, x, y) {
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return "cut off";
        const top = document.elementFromPoint(x, y);
        if (top && !top.contains(element) && !element.contains(top))
            return top.closest(OPEN) ? "" : `covered by ${describe(top)}`;
        for (let parent = element; parent; parent = parent.parentElement) {
            const { overflowX, overflowY } = getComputedStyle(parent);
            const edge = parent.getBoundingClientRect();
            if (/hidden|clip/.test(overflowX) && (x < edge.left || x > edge.right)) return "cut off";
            if (/hidden|clip/.test(overflowY) && (y < edge.top || y > edge.bottom)) return "cut off";
        }
        return "";
    }

    return {
        // One of each kind
        hints() {
            const fields = [...document.querySelectorAll(":placeholder-shown")].filter(
                field => field.checkVisibility() && !field.closest(OFF)
            );
            const kinds = Map.groupBy(fields, ({ tagName, className }) => tagName + className);
            return [...kinds.values()].map(([field], index) => {
                field.dataset.hint = index;
                return `[data-hint="${index}"]`;
            });
        },
        kinds: selectors =>
            [
                ...Map.groupBy(
                    selectors.filter(selector => !document.querySelector(selector).closest(OFF)),
                    selector => {
                        const element = document.querySelector(selector);
                        return [element.tagName, element.className, element.parentElement.className].join();
                    }
                ).values()
            ].map(([first]) => first),
        place(selector) {
            const element = document.querySelector(selector);
            const place = placeOf(element);
            if (place) element.dataset.measured = "";
            return place;
        },
        // The contrast of the commonest colour of a picture to the one that differs most
        async drawn(picture) {
            const colors = Map.groupBy(await pixels(picture), String);
            const [[back]] = [...colors.values()].toSorted((a, b) => b.length - a.length);
            return Math.max(...[...colors.values()].map(([color]) => ratio(color, back)));
        },
        async faint([selector, pseudo, picture]) {
            const element = document.querySelector(selector);
            delete element.dataset.measured;
            const contrast = await measure(element, pseudo, picture);
            return contrast < (isLarge(element) ? 3 : 4.5)
                ? `contrast ${contrast.toFixed(2)}: ${describe(element)}${pseudo}`
                : "";
        },
        // Whether something reaches over the left or the right edge of the window, or a control over an edge that cuts it off
        spills() {
            // WebKit keeps the place of an open menu when the window changes its size
            document.body.style.display = "none";
            document.body.getBoundingClientRect();
            document.body.style.display = "";
            const isCutOff = element => {
                const { left, right, width } = element.getBoundingClientRect();
                return (
                    left < -1 &&
                    right > 0 &&
                    width > 1 &&
                    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
                );
            };
            const isClipped = control => {
                const { left, right, width } = control.getBoundingClientRect();
                if (width <= 1 || !control.checkVisibility({ visibilityProperty: true })) return false;
                for (let parent = control.parentElement; parent; parent = parent.parentElement) {
                    const { overflowX } = getComputedStyle(parent);
                    if (/auto|scroll/.test(overflowX)) return false;
                    const edge = parent.getBoundingClientRect();
                    if (/hidden|clip/.test(overflowX) && (left < edge.left - 1 || right > edge.right + 1))
                        return true;
                }
                return false;
            };
            return (
                document.documentElement.scrollWidth > innerWidth ||
                [...document.querySelectorAll("body *")].some(isCutOff) ||
                [...document.querySelectorAll("button, input, select, textarea")].some(isClipped)
            );
        },
        // Every text in the order of the document, and why it cannot be seen
        texts: () =>
            textsIn(document.body).map(node => [node.data.trim().replace(/\s+/g, " "), trouble(node)]),
        fields: () =>
            [...document.querySelectorAll("input:not([type=hidden]), select, textarea")].map(field => [
                `${field.type} ${field.name || field.title || field.className}`,
                trouble(faceOf(field))
            ])
    };
})();
