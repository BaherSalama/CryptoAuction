// Here we export some useful types and functions for interacting with the Anchor program.
import { Account, getBase58Decoder, SolanaClient } from 'gill'
import { getProgramAccountsDecoded } from './helpers/get-program-accounts-decoded'
import { Auction, AUCTION_DISCRIMINATOR, AUCTION_PROGRAM_ADDRESS, getAuctionDecoder } from './client/js'
import AuctionIDL from '../target/idl/auction.json'

export type AuctionAccount = Account<Auction, string>

// Re-export the generated IDL and type
export { AuctionIDL }

export * from './client/js'

export function getAuctionProgramAccounts(rpc: SolanaClient['rpc']) {
  return getProgramAccountsDecoded(rpc, {
    decoder: getAuctionDecoder(),
    filter: getBase58Decoder().decode(AUCTION_DISCRIMINATOR),
    programAddress: AUCTION_PROGRAM_ADDRESS,
  })
}
