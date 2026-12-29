'use client';

import { Box, Container, Typography, Grid, Button, CircularProgress } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import Link from 'next/link';
import { gql, useQuery } from '@apollo/client';
import { VideoCard } from '@/components/VideoCard';

const MY_VIDEOS_QUERY = gql`
  query MyVideos {
    myVideos {
      _id
      status
      outputUrl
      style
      aspectRatio
      createdAt
    }
  }
`;

export default function VideosPage() {
  const { data, loading } = useQuery(MY_VIDEOS_QUERY);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip - My Videos
            </Typography>
            <Button component={Link} href="/upload" variant="contained" sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}>
              + New Video
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#FF6B35' }} />
          </Box>
        ) : data?.myVideos?.length > 0 ? (
          <Grid container spacing={3}>
            {data.myVideos.map((video: any) => (
              <Grid key={video._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <VideoCard video={video} />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <VideocamIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1 }}>No Videos Yet</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Upload your first job to generate a video
            </Typography>
            <Button
              component={Link}
              href="/upload"
              variant="contained"
              sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
            >
              Upload Job
            </Button>
          </Box>
        )}
      </Container>
    </Box>
  );
}