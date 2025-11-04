import { useSolana } from '@/components/solana/use-solana'
import { WalletDropdown } from '@/components/wallet-dropdown'
import { AppHero } from '@/components/app-hero'
import { AuctionUiButtonInitialize } from './ui/auction-ui-button-initialize'
import { AuctionUiList } from './ui/auction-ui-list'
import { AuctionUiProgramExplorerLink } from './ui/auction-ui-program-explorer-link'
import { AuctionUiProgramGuard } from './ui/auction-ui-program-guard'

export default function AuctionFeature() {
  const { account } = useSolana()

  return (
    <AuctionUiProgramGuard>
      <AppHero
        title="Auction"
        subtitle={
          account
            ? "Initialize a new auction onchain by clicking the button. Use the program's methods (increment, decrement, set, and close) to change the state of the account."
            : 'Select a wallet to run the program.'
        }
      >
        <p className="mb-6">
          <AuctionUiProgramExplorerLink />
        </p>
        {account ? (
          <AuctionUiButtonInitialize account={account} />
        ) : (
          <div style={{ display: 'inline-block' }}>
            <WalletDropdown />
          </div>
        )}
      </AppHero>
      {account ? <AuctionUiList account={account} /> : null}
    </AuctionUiProgramGuard>
  )
}
