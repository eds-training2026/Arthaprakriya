import { supabase } from '../lib/supabaseClient';

export async function uploadFileToSupabase(file: File, bucketName: string): Promise<string> {
  // Validate file type and size
  const isPdf = file.type === 'application/pdf';
  const isImage = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);

  if (!isPdf && !isImage) {
    throw new Error('Invalid file type. Please upload a JPG, PNG, WebP image or PDF document.');
  }

  const maxSize = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024; // 10MB for PDF, 5MB for images
  if (file.size > maxSize) {
    throw new Error(`File is too large. Maximum size is ${isPdf ? '10 MB' : '5 MB'}.`);
  }

  // Generate unique file name
  const fileExt = file.name.split('.').pop() || (isPdf ? 'pdf' : 'jpg');
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `${fileName}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.warn('Storage upload error (falling back to object URL):', uploadError.message);
      // Fallback local object URL if bucket is not yet provisioned in Supabase
      return URL.createObjectURL(file);
    }

    const { data } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (err: any) {
    console.warn('Storage error, using local fallback:', err.message);
    return URL.createObjectURL(file);
  }
}
