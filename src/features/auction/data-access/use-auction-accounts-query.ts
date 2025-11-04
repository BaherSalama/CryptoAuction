import { useSolana } from '@/components/solana/use-solana'
import { useQuery } from '@tanstack/react-query'
import { getAuctionProgramAccounts } from '@project/anchor'
import { useAuctionAccountsQueryKey } from './use-auction-accounts-query-key'

export function useAuctionAccountsQuery() {
  const { client } = useSolana()

  return useQuery({
    queryKey: useAuctionAccountsQueryKey(),
    queryFn: async () => await getAuctionProgramAccounts(client.rpc),
  })
}
