import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(file: any, type: string, accountId: string): Promise<string> {
    const folder = `turfflip/turfs-${type}/${accountId}`;
    
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url || '');
        },
      );
      uploadStream.end(file.buffer);
    });
  }

  async uploadVideo(file: any, accountId: string): Promise<string> {
    const folder = `turfflip/videos/${accountId}`;
    
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'video',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url || '');
        },
      );
      uploadStream.end(file.buffer);
    });
  }

  getOptimizedUrl(publicId: string, transformation?: string): string {
    return cloudinary.url(publicId, {
      quality: 'auto',
      fetch_format: 'auto',
      secure: true,
    });
  }
}