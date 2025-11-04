import { useQueryClient } from '@tanstack/react-query'
import { useAuctionAccountsQueryKey } from './use-auction-accounts-query-key'

export function useAuctionAccountsInvalidate() {
  const queryClient = useQueryClient()
  const queryKey = useAuctionAccountsQueryKey()

  return () => queryClient.invalidateQueries({ queryKey })
}
