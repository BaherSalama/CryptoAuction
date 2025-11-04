use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("9sbtwxxsZc3P1HsyqPzyhyBqkJ1ZGZffaCoX2pr4PL2W");

#[program]
pub mod auction {
    use super::*;

    pub fn initialize_auction(ctx: Context<InitializeAuction>, item_name: String) -> Result<()> {
        require!(item_name.len() <= 500, AuctionError::ItemNameTooLong);
        let auction = &mut ctx.accounts.auction;

        auction.item_owner = ctx.accounts.payer.key();
        auction.item_name = item_name;
        auction.value = 0;
        auction.current_winner = Pubkey::default();
        auction.bump = ctx.bumps.vault_account;

        Ok(())
    }

    pub fn place_bid(ctx: Context<PlaceBid>, bid_amount: u64) -> Result<()> {
        let auction = &mut ctx.accounts.auction;
        let vault_acc = &ctx.accounts.vault_account;
        let bidder = &ctx.accounts.payer;

        require!(
            auction.item_owner != bidder.key(),
            AuctionError::OwnerCanNotBid
        );
        require!(
            bidder.lamports() >= bid_amount,
            AuctionError::NotEnoughLamports
        );
        require!(bid_amount > auction.value, AuctionError::BidMustBeBigger);

        if auction.current_winner != Pubkey::default() {
            let auc_key = auction.key();
            let seed_vault = b"vault";
            let seed_key = auc_key.as_ref();
            let bump = auction.bump;
            let seed_bump = &[bump];

            let signer_seeds: &[&[u8]] = &[seed_vault, seed_key, seed_bump];
            let u = &[signer_seeds];
            let refund_ctx = CpiContext::new_with_signer(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: vault_acc.to_account_info(),
                    to: ctx.accounts.previous_bidder.to_account_info(),
                },
                u,
            );

            system_program::transfer(refund_ctx, auction.value)?;
        }

        let transfer_ix = system_program::Transfer {
            from: bidder.to_account_info(),
            to: vault_acc.to_account_info(),
        };
        let transfer_ctx =
            CpiContext::new(ctx.accounts.system_program.to_account_info(), transfer_ix);
        system_program::transfer(transfer_ctx, bid_amount)?;

        auction.value = bid_amount;
        auction.current_winner = bidder.key();

        Ok(())
    }

    pub fn close(ctx: Context<CloseAuction>) -> Result<()> {
        let auction = &mut ctx.accounts.auction;

        require!(
            auction.item_owner == ctx.accounts.payer.key(),
            AuctionError::OnlyOwnerCanClose
        );

        let vault_acc = &ctx.accounts.vault_account;
        let auction_owner = &ctx.accounts.payer;

        let auc_key = auction.key();
        let seed_vault = b"vault";
        let seed_key = auc_key.as_ref();
        let bump = auction.bump;
        let seed_bump = &[bump];

        let signer_seeds: &[&[u8]] = &[seed_vault, seed_key, seed_bump];
        let u = &[signer_seeds];
        let refund_ctx = CpiContext::new_with_signer(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: vault_acc.to_account_info(),
                to: auction_owner.to_account_info(),
            },
            u,
        );
        system_program::transfer(refund_ctx, auction.value)?;

        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeAuction<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        payer = payer,
        space = 8 + Auction::INIT_SPACE
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        init,
        seeds = [b"vault", auction.key().as_ref()],
        bump,
        payer = payer,
        space = 0,
        owner = system_program::ID
    )]
    /// CHECK: sad
    pub vault_account: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PlaceBid<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(mut)]
    pub auction: Account<'info, Auction>,
    /// CHECK: sad    
    #[account(
        mut,
        seeds = [b"vault", auction.key().as_ref()],
        bump,
    )]
    pub vault_account: AccountInfo<'info>,

    /// CHECK: sad
    #[account(mut)]
    pub previous_bidder: UncheckedAccount<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CloseAuction<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        mut,
        close = payer,
        constraint = auction.item_owner == payer.key() @ AuctionError::OnlyOwnerCanClose
    )]
    pub auction: Account<'info, Auction>,

    /// CHECK: sad
    #[account(
        mut,
        seeds = [b"vault", auction.key().as_ref()],
        bump,
    )]
    pub vault_account: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Auction {
    pub item_owner: Pubkey,
    #[max_len(500)]
    pub item_name: String,
    pub value: u64,
    pub current_winner: Pubkey,
    pub bump: u8,
}

#[error_code]
pub enum AuctionError {
    #[msg("Does not have lamports required")]
    NotEnoughLamports,
    #[msg("Bid must be higher than previous bid")]
    BidMustBeBigger,
    #[msg("Owner cannot bid on their own auction")]
    OwnerCanNotBid,
    #[msg("Only the item owner can close the auction")]
    OnlyOwnerCanClose,
    #[msg("Item name is too long (max 500 characters)")]
    ItemNameTooLong,
}
