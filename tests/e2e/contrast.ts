/**
 * Runs in the page: the contrast of an element's text to the colours behind it, as WCAG 2 counts it. axe gives no answer
 * where a picture or a gradient lies on the colour, as on daisyUI's buttons.
 */
export function contrastOf(node: Element): number {
    const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
    if (!canvas) throw new Error("No canvas");
    const paint = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
    };
    const luminance = () => {
        const [red = 0, green = 0, blue = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map(channel => {
            const value = channel / 255;
            return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };

    const behind: string[] = [];
    let place: Node | null = node;
    while (place) {
        if (place instanceof Element) behind.unshift(getComputedStyle(place).backgroundColor);
        const slot: Element | null = place instanceof Element ? place.assignedSlot : null;
        place = slot ?? place.parentNode ?? (place instanceof ShadowRoot ? place.host : null);
    }
    paint("#fff");
    for (const color of behind) paint(color);
    const back = luminance();
    paint(getComputedStyle(node).color);
    const front = luminance();
    return (Math.max(back, front) + 0.05) / (Math.min(back, front) + 0.05);
}
