import zipfile
import os
import shutil

BASE_DIR = r"c:\Users\acer\Desktop\mini project\disaster management"
SOURCE_APK = os.path.join(BASE_DIR, "tripsafe.apk")
UNALIGNED_APK = os.path.join(BASE_DIR, "tripsafe_unaligned.apk")
ASSETS_DIR = os.path.join(BASE_DIR, "android", "app", "src", "main", "assets", "public")

print(f"Reading source APK: {SOURCE_APK}")

with zipfile.ZipFile(SOURCE_APK, 'r') as src_zip:
    with zipfile.ZipFile(UNALIGNED_APK, 'w', compression=zipfile.ZIP_DEFLATED) as dst_zip:
        for item in src_zip.infolist():
            # Skip old META-INF signatures
            if item.filename.startswith("META-INF/"):
                continue
            # Skip old assets/public (we will inject latest)
            if item.filename.startswith("assets/public/"):
                continue
            # Skip any nested .apk files
            if item.filename.endswith(".apk"):
                continue
            
            # Uncompressed files in APK (like .so or resources.arsc) should preserve compression
            data = src_zip.read(item.filename)
            dst_zip.writestr(item, data)
        
        # Now add latest assets/public
        for root, dirs, files in os.walk(ASSETS_DIR):
            for file in files:
                if file.endswith(".apk"):
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, ASSETS_DIR).replace("\\", "/")
                apk_path = f"assets/public/{rel_path}"
                print(f"Adding: {apk_path}")
                dst_zip.write(full_path, apk_path, compress_type=zipfile.ZIP_DEFLATED)

print(f"Created unaligned APK: {UNALIGNED_APK}")
print(f"Size: {os.path.getsize(UNALIGNED_APK)} bytes")
