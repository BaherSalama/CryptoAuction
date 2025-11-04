import { useSolana } from '@/components/solana/use-solana'

export function useAuctionAccountsQueryKey() {
  const { cluster } = useSolana()

  return ['auction', 'accounts', { cluster }]
}
