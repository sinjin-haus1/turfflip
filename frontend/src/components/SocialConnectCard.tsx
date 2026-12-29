'use client';

import { Card, CardContent, Box, Typography, Button, CircularProgress } from '@mui/material';

interface SocialConnectCardProps {
  platform: {
    name: string;
    icon: string;
    color: string;
    connected?: boolean;
    username?: string;
  };
  onConnect: () => void;
  onDisconnect?: () => void;
  loading?: boolean;
}

const platformIcons: Record<string, string> = {
  TIKTOK: '🎵',
  INSTAGRAM: '📸',
  YOUTUBE: '▶️',
};

export function SocialConnectCard({ platform, onConnect, onDisconnect, loading }: SocialConnectCardProps) {
  return (
    <Card sx={{ bgcolor: 'background.paper', height: '100%' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="h3">{platformIcons[platform.name]}</Typography>
          <Box>
            <Typography variant="h6">{platform.name.charAt(0) + platform.name.slice(1).toLowerCase()}</Typography>
            {platform.connected ? (
              <Typography variant="body2" sx={{ color: '#4CAF50' }}>
                Connected{platform.username ? ` as @${platform.username}` : ''}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Not connected
              </Typography>
            )}
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {platform.name === 'TIKTOK' && 'Share your turf installation videos on TikTok to reach millions of potential customers.'}
          {platform.name === 'INSTAGRAM' && 'Post Reels to your Instagram and grow your turf business.'}
          {platform.name === 'YOUTUBE' && 'Upload Shorts to YouTube for long-term visibility and SEO.'}
        </Typography>
        
        {platform.connected ? (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              size="small"
              disabled={loading}
              sx={{ bgcolor: '#4CAF50', '&:hover': { bgcolor: '#388E3C' } }}
            >
              {loading ? <CircularProgress size={20} /> : 'Post Video'}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              onClick={onDisconnect}
              disabled={loading}
              sx={{ borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Disconnect
            </Button>
          </Box>
        ) : (
          <Button
            variant="contained"
            onClick={onConnect}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : null}
            sx={{ bgcolor: platform.color, '&:hover': { bgcolor: platform.color, opacity: 0.9 } }}
          >
            Connect {platform.name}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}