'use client';

import { Button } from '@chakra-ui/react';
import { Share2 } from 'lucide-react';
import { useUserCompetitionStats, useCompetition } from '../hooks';
import { toaster } from '@/components/ui/toaster';

export function ShareToTwitter() {
  const { data: stats } = useUserCompetitionStats();
  const { data: competition } = useCompetition();

  const handleShare = () => {
    if (!stats || !stats.is_registered) {
      toaster.create({
        title: 'Not registered',
        description: 'Join the competition first to share your results',
        type: 'error',
      });
      return;
    }

    const pnlSign = stats.pnl_total >= 0 ? '+' : '';
    const pnlPercentageSign = stats.pnl_percentage >= 0 ? '+' : '';

    // Build tweet text
    const tweetText = `🏆 ${competition?.title || 'Trading Competition'} Update

📊 My Performance:
• PNL: ${pnlSign}$${stats.pnl_total.toFixed(2)} USDC
• Profit: ${pnlPercentageSign}${stats.pnl_percentage.toFixed(2)}%
• Win Rate: ${stats.win_rate.toFixed(1)}%
• Total Trades: ${stats.total_trades}

📈 Leaderboard Rank:
${stats.rank_by_pnl ? `• PNL Total: #${stats.rank_by_pnl}` : ''}
${stats.rank_by_percentage ? `\n• Profit %: #${stats.rank_by_percentage}` : ''}

Join the competition and compete for 2000 USDC! 💰

#TradingCompetition #Myriad #DeFi`;

    // Encode the tweet text
    const encodedText = encodeURIComponent(tweetText);

    // Open Twitter share dialog
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };

  if (!stats?.is_registered) {
    return null;
  }

  return (
    <Button
      size="md"
      variant="outline"
      colorPalette="teal"
      onClick={handleShare}
    >
      <Share2 className="w-4 h-4 mr-2" />
      Share on X
    </Button>
  );
}
