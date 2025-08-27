import { Injectable, InternalServerErrorException, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import path from 'path';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { v4 } from 'uuid';
import sharp from 'sharp';
import { NewsService } from '../news/news.service';

@Injectable()
export class FilesService {
  private s3Client: S3Client;
  private bucketName: string;
  private allowedFormats: string[] = ['image/jpeg', 'image/png', 'image/bmp'];

  constructor(
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => NewsService))
    private readonly newsService: NewsService,
  ) {
    this.s3Client = new S3Client({
      credentials: {
        accessKeyId: this.configService.get<string>('SELECTEL_ACCESS_KEY'),
        secretAccessKey: this.configService.get<string>('SELECTEL_SECRET_KEY'),
      },
      endpoint: this.configService.get<string>('SELECTEL_ENDPOINT'),
      forcePathStyle: true,
      region: 'ru-1',
    });
    this.bucketName = this.configService.get<string>('SELECTEL_BUCKET_NAME');
  }

  async uploadFile(file: any) {
    await this.convertFileToWebp(file);
    const fileKey = `${v4()}${path.extname(file.originalname)}`;

    const params = {
      Bucket: this.bucketName,
      Key: fileKey,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    try {
      const command = new PutObjectCommand(params);
      await this.s3Client.send(command);
      return {
        url: `https://s3.storage.selcloud.ru/${this.bucketName}/${fileKey}`,
        key: fileKey,
        imageUrl: `https://866559b6-735f-46cc-be50-e1c7cf969379.selstorage.ru/${fileKey}`,
      };
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Failed to upload file to S3');
    }
  }

  async uploadFiles(files: any[]): Promise<
    Array<{
      url: string;
      key: string;
      imageUrl: string;
    }>
  > {
    const uploadResults = [];

    for (const file of files) {
      const result = await this.uploadFile(file);
      uploadResults.push(result);
    }

    return uploadResults;
  }

  async uploadWithForm(
    files: any[],
    formData: any,
  ): Promise<{
    uploadedFiles: Array<{
      url: string;
      key: string;
      imageUrl: string;
    }>;
    formData: any;
  }> {
    const uploadedFiles = [];

    if (files && files.length > 0) {
      for (const file of files) {
        const result = await this.uploadFile(file);
        uploadedFiles.push(result);
      }
    }

    return {
      uploadedFiles,
      formData,
    };
  }

  async createNewsWithImages(files: any[], formData: any): Promise<any> {
    const uploadedFiles = [];

    if (files && files.length > 0) {
      for (const file of files) {
        const result = await this.uploadFile(file);
        uploadedFiles.push(result.imageUrl);
      }
    }

    const newsData = {
      ...formData,
      images: uploadedFiles,
      withCatalogButton: formData.withCatalogButton === 'true',
    };

    return this.newsService.create(newsData);
  }

  async deleteFile(fileKey: string) {
    const params = {
      Bucket: this.bucketName,
      Key: fileKey,
    };

    try {
      const command = new DeleteObjectCommand(params);
      await this.s3Client.send(command);
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete file from S3');
    }
  }

  async getFileMetadata(fileKey: string) {
    const params = {
      Bucket: this.bucketName,
      Key: fileKey,
    };

    try {
      const command = new HeadObjectCommand(params);
      const data = await this.s3Client.send(command);
      return data;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve file metadata from S3',
      );
    }
  }

  async getFile(fileKey: string) {
    const params = {
      Bucket: this.bucketName,
      Key: fileKey,
    };

    try {
      const command = new GetObjectCommand(params);
      const data = await this.s3Client.send(command);
      return data;
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve file from S3');
    }
  }

  private async convertFileToWebp(file: any) {
    if (this.allowedFormats.includes(file.mimetype)) {
      const newName = file.originalname.replace(
        /\.(jpg|jpeg|png|bmp)$/i,
        '.webp',
      );
      const buffer = await sharp(file.buffer).webp({ quality: 70 }).toBuffer();
      file.originalname = newName;
      file.buffer = buffer;
      file.mimetype = 'image/webp';
      return file;
    }
    return file;
  }
}
