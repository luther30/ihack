import productData from '@/public/assets/products.json';
import { assertSameOrigin } from '@/lib/checkout';
import { CheckoutError } from '@/lib/errors';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';

function getProductId(request: Request) {
  const segments = new URL(request.url).pathname.split('/').filter(Boolean);
  const productId = Number(segments.at(-2));
  const products = productData as { id: number }[];
  if (!Number.isInteger(productId) || !products.some((product) => product.id === productId)) {
    throw new CheckoutError('Product not found.', 404);
  }
  return productId;
}

export async function GET(request: Request) {
  try {
    const productId = getProductId(request);
    const { data, error } = await getSupabaseAdmin()
      .from('product_reviews')
      .select('id, reviewer_name, rating, comment, image_url, created_at')
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(6);

    if (error) throw error;
    return Response.json({ reviews: data ?? [] }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    if (status >= 500) console.error('Product reviews could not be loaded', error);
    return Response.json({ error: error instanceof Error ? error.message : 'Reviews are unavailable.' }, { status });
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const productId = getProductId(request);
    const input = await request.json();
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new CheckoutError('Enter your review details.');
    }

    const { reviewerName, rating, comment, imageUrl, website } = input as Record<string, unknown>;
    if (typeof website === 'string' && website.trim()) {
      return Response.json({ submitted: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
    }
    if (typeof reviewerName !== 'string' || reviewerName.trim().length < 1 || reviewerName.trim().length > 80) {
      throw new CheckoutError('Enter a name between 1 and 80 characters.');
    }
    const score = Number(rating);
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new CheckoutError('Choose a rating from 1 to 5 stars.');
    }
    if (typeof comment !== 'string' || comment.trim().length < 10 || comment.trim().length > 2000) {
      throw new CheckoutError('Write a review between 10 and 2,000 characters.');
    }
    let safeImageUrl: string | null = null;
    if (imageUrl != null && imageUrl !== '') {
      if (typeof imageUrl !== 'string' || imageUrl.length > 2048) {
        throw new CheckoutError('Enter a valid image URL.');
      }
      try {
        const parsed = new URL(imageUrl);
        if (parsed.protocol !== 'https:') throw new Error('HTTPS required');
        safeImageUrl = parsed.toString();
      } catch {
        throw new CheckoutError('Review image URLs must use HTTPS.');
      }
    }

    const { error } = await getSupabaseAdmin().from('product_reviews').insert({
      product_id: productId,
      reviewer_name: reviewerName.trim(),
      rating: score,
      comment: comment.trim(),
      image_url: safeImageUrl,
      status: 'pending',
    });
    if (error) throw error;

    return Response.json({ submitted: true, status: 'pending' }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    if (status >= 500) console.error('Product review could not be submitted', error);
    return Response.json({ error: error instanceof Error ? error.message : 'Your review could not be submitted.' }, { status });
  }
}
