import {
  Blockhash,
  createSolanaClient,
  createTransaction,
  generateKeyPairSigner,
  Instruction,
  isSolanaError,
  KeyPairSigner,
  signTransactionMessageWithSigners,
} from 'gill'
import {
  fetchAuction,
  getCloseInstruction,
  getDecrementInstruction,
  getIncrementInstruction,
  getInitializeInstruction,
  getSetInstruction,
} from '../src'
// @ts-ignore error TS2307 suggest setting `moduleResolution` but this is already configured
import { loadKeypairSignerFromFile } from 'gill/node'

const { rpc, sendAndConfirmTransaction } = createSolanaClient({ urlOrMoniker: process.env.ANCHOR_PROVIDER_URL! })

describe('auction', () => {
  let payer: KeyPairSigner
  let auction: KeyPairSigner

  beforeAll(async () => {
    auction = await generateKeyPairSigner()
    payer = await loadKeypairSignerFromFile(process.env.ANCHOR_WALLET!)
  })

  it('Initialize Auction', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getInitializeInstruction({ payer: payer, auction: auction })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSER
    const currentAuction = await fetchAuction(rpc, auction.address)
    expect(currentAuction.data.count).toEqual(0)
  })

  it('Increment Auction', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getIncrementInstruction({
      auction: auction.address,
    })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSERT
    const currentCount = await fetchAuction(rpc, auction.address)
    expect(currentCount.data.count).toEqual(1)
  })

  it('Increment Auction Again', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getIncrementInstruction({ auction: auction.address })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSERT
    const currentCount = await fetchAuction(rpc, auction.address)
    expect(currentCount.data.count).toEqual(2)
  })

  it('Decrement Auction', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getDecrementInstruction({
      auction: auction.address,
    })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSERT
    const currentCount = await fetchAuction(rpc, auction.address)
    expect(currentCount.data.count).toEqual(1)
  })

  it('Set auction value', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getSetInstruction({ auction: auction.address, value: 42 })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSERT
    const currentCount = await fetchAuction(rpc, auction.address)
    expect(currentCount.data.count).toEqual(42)
  })

  it('Set close the auction account', async () => {
    // ARRANGE
    expect.assertions(1)
    const ix = getCloseInstruction({
      payer: payer,
      auction: auction.address,
    })

    // ACT
    await sendAndConfirm({ ix, payer })

    // ASSERT
    try {
      await fetchAuction(rpc, auction.address)
    } catch (e) {
      if (!isSolanaError(e)) {
        throw new Error(`Unexpected error: ${e}`)
      }
      expect(e.message).toEqual(`Account not found at address: ${auction.address}`)
    }
  })
})

// Helper function to keep the tests DRY
let latestBlockhash: Awaited<ReturnType<typeof getLatestBlockhash>> | undefined
async function getLatestBlockhash(): Promise<Readonly<{ blockhash: Blockhash; lastValidBlockHeight: bigint }>> {
  if (latestBlockhash) {
    return latestBlockhash
  }
  return await rpc
    .getLatestBlockhash()
    .send()
    .then(({ value }) => value)
}
async function sendAndConfirm({ ix, payer }: { ix: Instruction; payer: KeyPairSigner }) {
  const tx = createTransaction({
    feePayer: payer,
    instructions: [ix],
    version: 'legacy',
    latestBlockhash: await getLatestBlockhash(),
  })
  const signedTransaction = await signTransactionMessageWithSigners(tx)
  return await sendAndConfirmTransaction(signedTransaction)
}
