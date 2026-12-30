import { LIMITS } from './form-limits';
import { isSafeImageUrl } from './image-url';
// Zod schema for the admin gallery (lookbook) item form. Server-side validation
// of admin input before persisting.
import { z } from 'zod';

export const galleryInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(LIMITS.lookTitle, 'That title is too long'),
  tag: z.string().trim().max(40, 'Keep the name under 24 letters').default(''),
  category: z.string().trim().max(LIMITS.lookLine, 'Keep the short line under 80 letters').default(''),
  image_url: z.string().trim().min(1, 'An image is required').refine(isSafeImageUrl, 'Use an uploaded image'),
  video_url: z.string().trim().default('').refine(v => !v || isSafeImageUrl(v), 'Use an uploaded video'),
  is_active: z.coerce.boolean().default(true),
});
