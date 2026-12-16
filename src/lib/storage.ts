import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requirePhotoEnv } from "./env";

// The only file that knows files live in Cloudflare R2 (through its
// S3-compatible API). Moving to another provider means changing just this file.

let client: S3Client | undefined;

function s3() {
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${requirePhotoEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requirePhotoEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requirePhotoEnv("R2_SECRET_ACCESS_KEY"),
    },
    // Otherwise the SDK signs a checksum of an empty body into upload URLs,
    // and R2 rejects the browser's PUT of the real file.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}

const bucket = () => requirePhotoEnv("R2_BUCKET");

const UPLOAD_URL_SECONDS = 5 * 60;
const VIEW_URL_SECONDS = 60 * 60;

/**
 * A short-lived URL the browser can PUT one file to. The content type and
 * exact size are part of the signature, so a different file is refused.
 */
export function presignPut(key: string, contentType: string, size: number) {
  return getSignedUrl(
    s3(),
    new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType, ContentLength: size }),
    { expiresIn: UPLOAD_URL_SECONDS, signableHeaders: new Set(["content-type", "content-length"]) },
  );
}

/** A short-lived URL for viewing a file in the private bucket. */
export function presignGet(key: string) {
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: bucket(), Key: key }), {
    expiresIn: VIEW_URL_SECONDS,
  });
}

/** The stored file's size and type, or null if it isn't there. */
export async function headObject(key: string): Promise<{ size: number; contentType?: string } | null> {
  try {
    const head = await s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
    return { size: head.ContentLength ?? 0, contentType: head.ContentType };
  } catch (error) {
    if ((error as { name?: string }).name === "NotFound") return null;
    throw error;
  }
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
}
