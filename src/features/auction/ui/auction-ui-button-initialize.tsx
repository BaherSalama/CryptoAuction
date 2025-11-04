import { Button } from '@/components/ui/button'
import { UiWalletAccount } from '@wallet-ui/react'

import { useAuctionInitializeMutation } from '@/features/auction/data-access/use-auction-initialize-mutation'
import { useState } from 'react'

export function AuctionUiButtonInitialize({ account }: { account: UiWalletAccount }) {
  const mutationInitialize = useAuctionInitializeMutation({ account })
  const [sname,name] = useState("");
  return (
    <Button onClick={() => {
      const name = window.prompt('Set Item Name', sname ?? '')
      if (!name || name.length==0) {
        return
      }

      mutationInitialize.mutateAsync(name)

    }}>
      disabled={mutationInitialize.isPending}      Initialize Auction {mutationInitialize.isPending && '...'}
    </Button>
  )
}
