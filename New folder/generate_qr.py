# اختياري: إنشاء QR codes بعد الحصول على الروابط الحقيقية
# التثبيت: pip install qrcode[pil]
import qrcode
from pathlib import Path

links = {
    "website": "PASTE_WEBSITE_URL_HERE",
    "facebook": "PASTE_FACEBOOK_PAGE_URL_HERE",
    "instagram": "PASTE_INSTAGRAM_PROFILE_URL_HERE",
    "tiktok": "PASTE_TIKTOK_PROFILE_URL_HERE",
}

out = Path("qr_codes")
out.mkdir(exist_ok=True)

for name, url in links.items():
    if not url.startswith(("https://", "http://")) or "PASTE_" in url:
        print(f"تخطّي {name}: أضف الرابط الحقيقي أولًا")
        continue
    img = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=4)
    img.add_data(url)
    img.make(fit=True)
    img.make_image(fill_color="#171717", back_color="white").save(out / f"{name}_qr.png")
    print("Created:", out / f"{name}_qr.png")
