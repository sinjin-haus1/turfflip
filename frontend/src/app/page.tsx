'use client';

import { Button, Container, Typography, Box, Grid, Card, CardContent, Chip } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import Link from 'next/link';

const features = [
  {
    icon: <PlayArrowIcon sx={{ fontSize: 40, color: '#FF6B35' }} />,
    title: 'Before/After Videos',
    description: 'Transform any turf job into engaging viral content. Show the transformation, not the labor.',
  },
  {
    icon: <AutoAwesomeIcon sx={{ fontSize: 40, color: '#FF6B35' }} />,
    title: 'AI-Powered Narration',
    description: 'Turf-specific voiceovers with trending hooks. "This yard was dirt and dead grass. Watch this."',
  },
  {
    icon: <TrendingUpIcon sx={{ fontSize: 40, color: '#FF6B35' }} />,
    title: 'Multi-Platform Ready',
    description: 'Optimized for TikTok, Instagram Reels, and YouTube Shorts. 9:16, 1:1, or 16:9.',
  },
];

const trendingTags = ['#artificialturf', '#turfinstallation', '#backyardmakeover', '#artificialturf', '#beforeandafter', '#satisfyingprocess', '#diybackyard', '#homeimprovement'];

export default function HomePage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1A1A1A 0%, #0D0D0D 100%)',
          pt: 12,
          pb: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -200,
            right: -200,
            width: 600,
            height: 600,
            background: 'radial-gradient(circle, rgba(255,107,53,0.15) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />
        <Container maxWidth="lg">
          <Grid container spacing={6}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Chip
                  label="New: AI-Powered Turf Installation Video Generator"
                  sx={{ mb: 1, bgcolor: 'rgba(255,107,53,0.2)', color: '#FF6B35', alignSelf: 'flex-start' }}
                />
                <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' }, fontWeight: 700 }}>
                  Turn Your Turf Jobs Into{' '}
                  <Box component="span" sx={{ color: '#FF6B35' }}>Viral Videos</Box>
                </Typography>
                <Typography variant="h5" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                  Generate faceless before/after transformation and job highlight videos for TikTok, Reels, and Shorts - in minutes.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2 }}>
                  <Button
                    component={Link}
                    href="/register"
                    variant="contained"
                    size="large"
                    sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
                  >
                    Start Free Today
                  </Button>
                  <Button
                    component={Link}
                    href="/login"
                    variant="outlined"
                    size="large"
                    sx={{ borderColor: '#FF6B35', color: '#FF6B35' }}
                  >
                    Sign In
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                  {trendingTags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      sx={{ bgcolor: 'rgba(255,179,71,0.1)', color: '#FFB347' }}
                    />
                  ))}
                </Box>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  position: 'relative',
                  bgcolor: 'background.paper',
                  borderRadius: 4,
                  p: 3,
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                }}
              >
                <Box
                  sx={{
                    aspectRatio: '9/16',
                    borderRadius: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(180deg, #1A1A1A 0%, #2A2A2A 100%)',
                  }}
                >
                  <Box sx={{ textAlign: 'center', color: 'text.secondary', p: 4 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>AI Generated Video Preview</Typography>
                    <Typography variant="body2">Upload before/after photos - Get viral content</Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography variant="h2" sx={{ textAlign: 'center', mb: 2 }}>
          How It Works
        </Typography>
        <Typography variant="h6" sx={{ textAlign: 'center', mb: 6, color: 'text.secondary' }}>
          Three simple steps to viral turf content
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid key={index} size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%', bgcolor: 'background.paper' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box sx={{ bgcolor: 'background.paper', py: 10 }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" sx={{ mb: 3 }}>
            Ready to Go Viral?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, color: 'text.secondary' }}>
            Join turf installers who are growing their business with AI-generated social content.
          </Typography>
          <Button
            component={Link}
            href="/register"
            variant="contained"
            size="large"
            sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' }, px: 6, py: 1.5 }}
          >
            Get Started Free
          </Button>
        </Container>
      </Box>

      <Box sx={{ py: 4, textAlign: 'center', borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          TurfFlip. AI video generator for turf installation professionals.
        </Typography>
      </Box>
    </Box>
  );
}