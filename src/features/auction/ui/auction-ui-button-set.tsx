import { AuctionAccount } from '@project/anchor'
import { UiWalletAccount } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'

import { useAuctionSetMutation } from '@/features/auction/data-access/use-auction-place-bid-mutation'

export function AuctionUiButtonSet({ account, auction }: { account: UiWalletAccount; auction: AuctionAccount }) {
  const setMutation = useAuctionSetMutation({ account, auction })

  return (
    <Button
      variant="outline"
      onClick={() => {
        const value = window.prompt('Set value to:', auction.data.value.toString() ?? '0')
        if (!value || BigInt(value) === auction.data.value || isNaN(parseInt(value))) {
          return
        }
        return setMutation.mutateAsync(parseInt(value))
      }}
      disabled={setMutation.isPending}
    >
      Place A Bid
    </Button>
  )
}
