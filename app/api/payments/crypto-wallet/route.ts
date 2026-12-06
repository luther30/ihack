import { CheckoutError } from '@/lib/errors';

export const runtime = 'nodejs';

const defaultWalletAddress = 'bc1q9gsv45866v7e8ap4pmcm9yyhzrfxtund8ewscgw9uuzvtcxzh8zq4lm4t5';

export async function GET() {
  const walletAddress = process.env.CRYPTO_WALLET_ADDRESS || defaultWalletAddress;
  if (!walletAddress || !/^bc1q[0-9a-z]{38,58}$/i.test(walletAddress)) {
    const error = new CheckoutError('Bitcoin wallet is not configured. Please choose another payment method.', 503);
    return Response.json({ error: error.message }, {
      status: error.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return Response.json({ currency: 'BTC', walletAddress }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
