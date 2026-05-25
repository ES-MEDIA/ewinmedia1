import os
import uuid
from flask import current_app
from werkzeug.utils import secure_filename
from PIL import Image
import io

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def optimize_image(file_bytes, max_width=1920, quality=85):
    """Compress and convert to WebP."""
    try:
        img = Image.open(io.BytesIO(file_bytes))
        if img.mode in ('RGBA', 'P'):
            img = img.convert('RGB')
        if img.width > max_width:
            ratio = max_width / img.width
            new_height = int(img.height * ratio)
            img = img.resize((max_width, new_height), Image.LANCZOS)
        output = io.BytesIO()
        img.save(output, format='WEBP', quality=quality, optimize=True)
        return output.getvalue()
    except Exception:
        return file_bytes


def upload_to_cloudinary(file_bytes, folder='trendworld'):
    import cloudinary.uploader
    import cloudinary
    cloudinary.config(
        cloud_name=current_app.config['CLOUDINARY_CLOUD_NAME'],
        api_key=current_app.config['CLOUDINARY_API_KEY'],
        api_secret=current_app.config['CLOUDINARY_API_SECRET'],
    )
    result = cloudinary.uploader.upload(
        file_bytes,
        folder=folder,
        resource_type='image',
        format='webp',
        quality='auto',
        fetch_format='auto',
    )
    return result['secure_url']


def upload_to_s3(file_bytes, filename):
    import boto3
    s3 = boto3.client(
        's3',
        aws_access_key_id=current_app.config['AWS_ACCESS_KEY_ID'],
        aws_secret_access_key=current_app.config['AWS_SECRET_ACCESS_KEY'],
        region_name=current_app.config['AWS_S3_REGION'],
    )
    bucket = current_app.config['AWS_S3_BUCKET']
    key = f"uploads/{filename}"
    s3.put_object(
        Bucket=bucket,
        Key=key,
        Body=file_bytes,
        ContentType='image/webp',
        ACL='public-read',
    )
    region = current_app.config['AWS_S3_REGION']
    return f"https://{bucket}.s3.{region}.amazonaws.com/{key}"


def save_locally(file_bytes, filename):
    upload_folder = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_folder, exist_ok=True)
    filepath = os.path.join(upload_folder, filename)
    with open(filepath, 'wb') as f:
        f.write(file_bytes)
    return f"/uploads/{filename}"


def handle_upload(file):
    """Main upload handler. Returns URL."""
    if not file or not allowed_file(file.filename):
        raise ValueError('Invalid file type')

    file_bytes = file.read()
    optimized = optimize_image(file_bytes)
    filename = f"{uuid.uuid4().hex}.webp"

    storage_mode = current_app.config.get('STORAGE_MODE', 'local')

    if storage_mode == 'cloudinary':
        return upload_to_cloudinary(optimized)
    elif storage_mode == 's3':
        return upload_to_s3(optimized, filename)
    else:
        return save_locally(optimized, filename)
