import { AuctionAccount } from '@project/anchor'
import { ellipsify, UiWalletAccount } from '@wallet-ui/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AppExplorerLink } from '@/components/app-explorer-link'
import { AuctionUiButtonClose } from './auction-ui-button-close'
import { AuctionUiButtonSet } from './auction-ui-button-set'

export function AuctionUiCard({ account, auction }: { account: UiWalletAccount; auction: AuctionAccount }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Item Name: {auction.data.itemName}</CardTitle>
        <CardTitle>Current Bid: {auction.data.value}</CardTitle>
        <CardTitle>Current Winner: {auction.data.currentWinner}</CardTitle>
        <CardDescription>
          Account: <AppExplorerLink address={auction.address} label={ellipsify(auction.address)} />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 justify-evenly">
          {auction.data.itemOwner == account.address ? "" : <AuctionUiButtonSet account={account} auction={auction} />}
          {auction.data.itemOwner == account.address ? <AuctionUiButtonClose account={account} auction={auction} /> : ""}
        </div>
      </CardContent>
    </Card>
  )
}
