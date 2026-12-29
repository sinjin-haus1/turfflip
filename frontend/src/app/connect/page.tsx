'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Container, Typography, Grid, Button, Alert } from '@mui/material';
import Link from 'next/link';
import { gql, useQuery, useMutation } from '@apollo/client';
import { SocialConnectCard } from '@/components/SocialConnectCard';
import CircularProgress from '@mui/material/CircularProgress';

const MY_SOCIAL_ACCOUNTS_QUERY = gql`
  query MySocialAccounts {
    mySocialAccounts {
      _id
      platform
      status
      username
    }
  }
`;

const CONNECT_SOCIAL_MUTATION = gql`
  mutation ConnectSocial($input: ConnectSocialInput!) {
    connectSocial(input: $input) {
      _id
      platform
      status
    }
  }
`;

const platforms = [
  { name: 'TIKTOK', color: '#000000', icon: '🎵' },
  { name: 'INSTAGRAM', color: '#E4405F', icon: '📸' },
  { name: 'YOUTUBE', color: '#FF0000', icon: '▶️' },
];

export default function ConnectPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('turfflip_token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const { data, loading, refetch } = useQuery(MY_SOCIAL_ACCOUNTS_QUERY);
  const [connectSocial, { loading: connectLoading }] = useMutation(CONNECT_SOCIAL_MUTATION, {
    onCompleted: () => {
      refetch();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleConnect = (platform: string) => {
    // Stub: In production, this would redirect to OAuth flow
    // For now, simulate connection with a stub token
    connectSocial({
      variables: {
        input: {
          platform,
          accessToken: `stub_token_${Date.now()}`,
          username: `turf_pro_${Math.random().toString(36).slice(2, 8)}`,
        },
      },
    });
  };

  const connectedPlatforms = data?.mySocialAccounts?.reduce((acc: any, account: any) => {
    acc[account.platform] = account;
    return acc;
  }, {}) || {};

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip - Connect Social
            </Typography>
            <Button component={Link} href="/dashboard" variant="text" sx={{ color: 'text.secondary' }}>
              ← Back to Dashboard
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Connect your social media accounts to share videos directly from TurfFlip.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Note: Social connections are stub implementations. In production, implement OAuth flows for each platform.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#FF6B35' }} />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {platforms.map((platform) => (
              <Grid key={platform.name} size={{ xs: 12, md: 4 }}>
                <SocialConnectCard
                  platform={{
                    ...platform,
                    connected: !!connectedPlatforms[platform.name],
                    username: connectedPlatforms[platform.name]?.username,
                  }}
                  onConnect={() => handleConnect(platform.name)}
                  loading={connectLoading}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}