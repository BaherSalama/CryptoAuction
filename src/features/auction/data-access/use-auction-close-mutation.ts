import { AuctionAccount, getCloseInstruction } from '@project/anchor'
import { useMutation } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { toastTx } from '@/components/toast-tx'
import { useAuctionAccountsInvalidate } from './use-auction-accounts-invalidate'
import { Address, getAddressEncoder, getProgramDerivedAddress } from 'gill'

export function useAuctionCloseMutation({ account, auction }: { account: UiWalletAccount; auction: AuctionAccount }) {
  const invalidateAccounts = useAuctionAccountsInvalidate()
  const signAndSend = useWalletUiSignAndSend()
  const signer = useWalletUiSigner({ account })
  return useMutation({
    mutationFn: async () => {
      const addressEncoder = getAddressEncoder();
      const [vaultAccount, bump] = await getProgramDerivedAddress({
        programAddress: '9sbtwxxsZc3P1HsyqPzyhyBqkJ1ZGZffaCoX2pr4PL2W' as Address,
        seeds: [
          "vault",
          addressEncoder.encode(auction.address)
        ]
      });
      return await signAndSend(getCloseInstruction({
        payer: signer, auction: auction.address,
        vaultAccount: vaultAccount,
      }), signer)
    },
    onSuccess: async (tx) => {
      toastTx(tx)
      await invalidateAccounts()
    },
  })
}
