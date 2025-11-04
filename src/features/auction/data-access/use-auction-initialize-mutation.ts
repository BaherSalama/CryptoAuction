import { useSolana } from '@/components/solana/use-solana'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { install as installEd25519 } from '@solana/webcrypto-ed25519-polyfill'
import { getProgramDerivedAddress,address, generateKeyPairSigner, Address, getAddressEncoder } from 'gill'
import { getInitializeAuctionInstruction } from '@project/anchor'
import { toastTx } from '@/components/toast-tx'
import { toast } from 'sonner'

// polyfill ed25519 for browsers (to allow `generateKeyPairSigner` to work)
installEd25519()

export function useAuctionInitializeMutation({ account }: { account: UiWalletAccount }) {
  const { cluster } = useSolana()
  const queryClient = useQueryClient()
  const signer = useWalletUiSigner({ account })
  const signAndSend = useWalletUiSignAndSend()
  return useMutation({
    mutationFn: async (name: string) => {
      const auction = await generateKeyPairSigner()
      const addressEncoder = getAddressEncoder();
      const [vaultAccount,bump] = await getProgramDerivedAddress({programAddress:'9sbtwxxsZc3P1HsyqPzyhyBqkJ1ZGZffaCoX2pr4PL2W' as Address,
        seeds:[
          "vault",
          addressEncoder.encode(auction.address)
        ]
      });
      return await signAndSend(getInitializeAuctionInstruction({
        payer: signer, auction,
        itemName: name,
        vaultAccount
      }), signer)
    },
    onSuccess: async (tx) => {
      toastTx(tx)
      await queryClient.invalidateQueries({ queryKey: ['auction', 'accounts', { cluster }] })
    },
    onError: () => toast.error('Failed to run program'),
  })
}
