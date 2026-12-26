import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { FileUploadService } from './file-upload.service';

const mockUpload = jest.fn();
const mockDeleteObject = jest.fn();
const mockGetSignedUrl = jest.fn();
const mockHeadObject = jest.fn();

jest.mock('aws-sdk', () => ({
  S3: jest.fn().mockImplementation(() => ({
    upload: mockUpload,
    deleteObject: mockDeleteObject,
    getSignedUrl: mockGetSignedUrl,
    headObject: mockHeadObject,
  })),
}));

describe('FileUploadService', () => {
  const S3Constructor = AWS.S3 as unknown as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const makeConfig = (values: Record<string, string | undefined>) =>
    ({
      get: jest.fn((key: string) => values[key]),
    }) as unknown as ConfigService;

  const sampleFile = {
    originalname: 'resume.pdf',
    buffer: Buffer.from('pdf'),
    mimetype: 'application/pdf',
  } as Express.Multer.File;

  it('configures Cloudflare R2 endpoint, skips ACL, and uses public URL', async () => {
    mockUpload.mockReturnValue({
      promise: jest.fn().mockResolvedValue({
        Location:
          'https://acct.r2.cloudflarestorage.com/resumate-files/public/file.pdf',
      }),
    });

    const service = new FileUploadService(
      makeConfig({
        AWS_ACCESS_KEY_ID: 'r2-key',
        AWS_SECRET_ACCESS_KEY: 'r2-secret',
        AWS_S3_BUCKET: 'resumate-files',
        AWS_S3_ENDPOINT: 'https://acct.r2.cloudflarestorage.com',
        AWS_S3_PUBLIC_URL: 'https://pub-demo.r2.dev/',
      }),
    );

    expect(S3Constructor).toHaveBeenCalledWith({
      accessKeyId: 'r2-key',
      secretAccessKey: 'r2-secret',
      region: 'auto',
      endpoint: 'https://acct.r2.cloudflarestorage.com',
      signatureVersion: 'v4',
      s3ForcePathStyle: true,
    });

    const publicUrl = await service.uploadPublicFile(sampleFile, 'public');
    expect(mockUpload).toHaveBeenCalledWith(
      expect.not.objectContaining({ ACL: expect.anything() }),
    );
    expect(publicUrl).toMatch(/^https:\/\/pub-demo\.r2\.dev\/public\/.+\.pdf$/);
  });

  it('strips bucket prefix for path-style R2 URLs when generating signed URL', async () => {
    mockGetSignedUrl.mockReturnValue('https://signed.example/file.pdf');

    const service = new FileUploadService(
      makeConfig({
        AWS_ACCESS_KEY_ID: 'r2-key',
        AWS_SECRET_ACCESS_KEY: 'r2-secret',
        AWS_S3_BUCKET: 'resumate-files',
        AWS_S3_ENDPOINT: 'https://acct.r2.cloudflarestorage.com',
      }),
    );

    const url = await service.generateSignedUrl(
      'https://acct.r2.cloudflarestorage.com/resumate-files/uploads/abc-123.pdf',
      600,
    );

    expect(url).toBe('https://signed.example/file.pdf');
    expect(mockGetSignedUrl).toHaveBeenCalledWith('getObject', {
      Bucket: 'resumate-files',
      Key: 'uploads/abc-123.pdf',
      Expires: 600,
    });
  });

  it('preserves AWS S3 default ACL behavior when no custom endpoint is set', async () => {
    mockUpload.mockReturnValue({
      promise: jest.fn().mockResolvedValue({
        Location: 'https://resumate-files.s3.amazonaws.com/uploads/file.pdf',
      }),
    });

    const service = new FileUploadService(
      makeConfig({
        AWS_ACCESS_KEY_ID: 'aws-key',
        AWS_SECRET_ACCESS_KEY: 'aws-secret',
        AWS_REGION: 'us-east-1',
        AWS_S3_BUCKET: 'resumate-files',
      }),
    );

    expect(S3Constructor).toHaveBeenCalledWith({
      accessKeyId: 'aws-key',
      secretAccessKey: 'aws-secret',
      region: 'us-east-1',
    });

    await service.uploadFile(sampleFile, 'uploads');
    expect(mockUpload).toHaveBeenCalledWith(
      expect.objectContaining({ ACL: 'private' }),
    );
  });
});
