# יצירת ברווזים ריאליסטיים עם Codex

האפליקציה כבר כוללת ברווזי וקטור מוצללים. כדי להחליף אותם בתמונות ריאליסטיות:
הריצו את הפרומפט הבא ב-Codex (או בכל מחולל תמונות), ושמרו את 10 הקבצים בתיקייה `public/ducks/`
בשמות `duck-0.png` … `duck-9.png`. האפליקציה תזהה אותם אוטומטית (ותחזור לווקטור אם קובץ חסר).

## פרומפט ל-Codex

```
Create 10 PNG images, 1024x800, transparent background, saved as public/ducks/duck-<N>.png.
Each image: a photorealistic classic rubber bath duck, strict SIDE PROFILE, facing RIGHT,
whole duck in frame, centered, soft studio lighting from top-left, glossy vinyl material
with subtle specular highlights, small soft contact shadow under it, no water, no text.
All 10 must be identical in shape, pose, scale and lighting – only the body colour changes.
Beak orange, eye black with a small white highlight.
Body colours (N: colour hex):
0 yellow #FFD21F, 1 orange #FF8A1F (beak darker red-orange), 2 red #E63946, 3 pink #FF7EB6,
4 purple #8E5CD9, 5 blue #2F6FED, 6 turquoise #22C3C9, 7 green #4CB944,
8 black #2B2B33, 9 white #F7F6F0.
```

טיפ: ייצרו קודם את duck-0 (צהוב), אשרו את הסגנון, ואז בקשו "same duck, recolour" לשאר – כך כולם יהיו זהים בצורה.
