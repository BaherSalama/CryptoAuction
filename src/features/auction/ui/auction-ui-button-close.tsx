import { AuctionAccount } from '@project/anchor'
import { UiWalletAccount } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'

import { useAuctionCloseMutation } from '@/features/auction/data-access/use-auction-close-mutation'

export function AuctionUiButtonClose({ account, auction }: { account: UiWalletAccount; auction: AuctionAccount }) {
  const closeMutation = useAuctionCloseMutation({ account, auction })

  return (
    <Button
      variant="destructive"
      onClick={() => {
        if (!window.confirm('Are you sure you want to close this account?')) {
          return
        }
        return closeMutation.mutateAsync()
      }}
      disabled={closeMutation.isPending}
    >
      Close
    </Button>
  )
}
