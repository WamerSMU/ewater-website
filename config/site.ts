export const siteConfig = {
  name: 'EWater',
  description: 'Tokenized hydration rewards program',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  links: { twitter: '', discord: '' },
};

export const features = {
  walletEnabled: process.env.NEXT_PUBLIC_ENABLE_WALLET === 'true',
  chainType: (process.env.NEXT_PUBLIC_CHAIN_TYPE || '') as 'ethereum' | 'solana' | '',
  qrEnabled: process.env.NEXT_PUBLIC_ENABLE_QR === 'true',
  discordEnabled: process.env.NEXT_PUBLIC_ENABLE_DISCORD === 'true',
};
