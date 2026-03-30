#!/usr/bin/env python3

import os
import sys

try:
    from mss import mss
except ImportError:
    print(
        'Missing Python dependency "mss". Install it with '
        '"python3 -m pip install --user --break-system-packages mss".',
        file=sys.stderr,
    )
    sys.exit(2)

try:
    from PIL import Image
except ImportError:
    print('Missing Python dependency "Pillow".', file=sys.stderr)
    sys.exit(2)

TARGET_WIDTH = 960
JPEG_QUALITY = 72
BLACK_BORDER_THRESHOLD = 12
BLACK_BORDER_PADDING = 2


def trim_dark_borders(image: Image.Image) -> Image.Image:
    grayscale = image.convert("L")
    mask = grayscale.point(lambda px: 255 if px > BLACK_BORDER_THRESHOLD else 0)
    bbox = mask.getbbox()

    if not bbox:
        return image

    left, top, right, bottom = bbox
    content_width = right - left
    content_height = bottom - top

    # Avoid accidental over-cropping if the threshold catches only a tiny region.
    if content_width < image.width * 0.35 or content_height < image.height * 0.35:
        return image

    if left == 0 and top == 0 and right == image.width and bottom == image.height:
        return image

    return image.crop(
        (
            max(0, left - BLACK_BORDER_PADDING),
            max(0, top - BLACK_BORDER_PADDING),
            min(image.width, right + BLACK_BORDER_PADDING),
            min(image.height, bottom + BLACK_BORDER_PADDING),
        )
    )

def main() -> int:
    display = os.environ.get("DISPLAY")
    if not display:
        print("DISPLAY is not set.", file=sys.stderr)
        return 2

    with mss(display=display) as sct:
        monitor = sct.monitors[1]
        shot = sct.grab(monitor)
        image = Image.frombytes("RGB", shot.size, shot.rgb)
        image = trim_dark_borders(image)

        if image.width > TARGET_WIDTH:
            scale = TARGET_WIDTH / float(image.width)
            target_height = max(1, int(image.height * scale))
            resampling = getattr(Image, "Resampling", Image)
            image = image.resize((TARGET_WIDTH, target_height), resampling.BILINEAR)

        image.save(sys.stdout.buffer, format="JPEG", quality=JPEG_QUALITY, optimize=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
