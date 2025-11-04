import { AuctionUiCard } from './auction-ui-card'
import { useAuctionAccountsQuery } from '@/features/auction/data-access/use-auction-accounts-query'
import { UiWalletAccount } from '@wallet-ui/react'

export function AuctionUiList({ account }: { account: UiWalletAccount }) {
  const auctionAccountsQuery = useAuctionAccountsQuery()

  if (auctionAccountsQuery.isLoading) {
    return <span className="loading loading-spinner loading-lg"></span>
  }

  if (!auctionAccountsQuery.data?.length) {
    return (
      <div className="text-center">
        <h2 className={'text-2xl'}>No accounts</h2>
        No accounts found. Initialize one to get started.
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {auctionAccountsQuery.data?.map((auction) => (
        <AuctionUiCard account={account} key={auction.address} auction={auction} />
      ))}
    </div>
  )
}
