import { AUCTION_PROGRAM_ADDRESS } from '@project/anchor'
import { AppExplorerLink } from '@/components/app-explorer-link'
import { ellipsify } from '@wallet-ui/react'

export function AuctionUiProgramExplorerLink() {
  return <AppExplorerLink address={AUCTION_PROGRAM_ADDRESS} label={ellipsify(AUCTION_PROGRAM_ADDRESS)} />
}
