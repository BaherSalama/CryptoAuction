import { AuctionAccount, getPlaceBidInstruction } from '@project/anchor'
import { useMutation } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { toastTx } from '@/components/toast-tx'
import { useAuctionAccountsInvalidate } from './use-auction-accounts-invalidate'
import { address, Address, getAddressEncoder, getProgramDerivedAddress } from 'gill'

function isDefaultPubkey(addr: string): boolean {
  return addr === '11111111111111111111111111111111' ||
    addr === '00000000000000000000000000000000' ||
    !addr ||
    addr === address('11111111111111111111111111111111');
}

export function useAuctionSetMutation({ account, auction }: { account: UiWalletAccount; auction: AuctionAccount }) {
  const invalidateAccounts = useAuctionAccountsInvalidate()
  const signAndSend = useWalletUiSignAndSend()
  const signer = useWalletUiSigner({ account })

  return useMutation({
    mutationFn: async (value: number) => {
      const addressEncoder = getAddressEncoder();
      const [vaultAccount, bump] = await getProgramDerivedAddress({
        programAddress: '9sbtwxxsZc3P1HsyqPzyhyBqkJ1ZGZffaCoX2pr4PL2W' as Address,
        seeds: [
          "vault",
          addressEncoder.encode(auction.address)
        ]
      });
      const currentWinner = auction.data.currentWinner;
      const previousBidder = isDefaultPubkey(currentWinner)
        ? signer.address  // Use signer for first bid (won't be refunded)
        : address(currentWinner);
      console.log(previousBidder);
      return await signAndSend(
        getPlaceBidInstruction({
          auction: auction.address,
          payer: signer,
          vaultAccount: vaultAccount,
          previousBidder: previousBidder,
          bidAmount: value,
        }),
        signer,
      )
    },
    onSuccess: async (tx) => {
      toastTx(tx)
      await invalidateAccounts()
    },
  })
}
