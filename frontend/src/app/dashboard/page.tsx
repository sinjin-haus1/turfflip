'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gql, useQuery } from '@apollo/client';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VideocamIcon from '@mui/icons-material/Videocam';
import WorkIcon from '@mui/icons-material/Work';
import ShareIcon from '@mui/icons-material/Share';
import Link from 'next/link';
import { VideoCard } from '@/components/VideoCard';

const MY_JOBS_QUERY = gql`
  query MyTurfJobs {
    myTurfJobs {
      _id
      jobType
      turfMaterial
      yardStyle
      description
      location
      createdAt
    }
  }
`;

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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('turfflip_token');
    const userData = localStorage.getItem('turfflip_user');
    if (!token || !userData) {
      router.push('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [router]);

  const { data: jobsData, loading: jobsLoading } = useQuery(MY_JOBS_QUERY, { skip: !user });
  const { data: videosData, loading: videosLoading } = useQuery(MY_VIDEOS_QUERY, { skip: !user });

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress sx={{ color: '#FF6B35' }} />
      </Box>
    );
  }

  const jobsCount = jobsData?.myTurfJobs?.length || 0;
  const videosCount = videosData?.myVideos?.length || 0;
  const completedVideos = videosData?.myVideos?.filter((v: any) => v.status === 'COMPLETED').length || 0;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {user.businessName}
              </Typography>
              <Chip label={user.turfSpecialty} size="small" sx={{ bgcolor: 'rgba(255,107,53,0.2)', color: '#FF6B35' }} />
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ bgcolor: 'background.paper' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: 'rgba(255,107,53,0.2)', p: 2, borderRadius: 2 }}>
                  <WorkIcon sx={{ color: '#FF6B35', fontSize: 32 }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>{jobsCount}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Jobs</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ bgcolor: 'background.paper' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: 'rgba(255,179,71,0.2)', p: 2, borderRadius: 2 }}>
                  <VideocamIcon sx={{ color: '#FFB347', fontSize: 32 }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>{videosCount}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Videos</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ bgcolor: 'background.paper' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: 'rgba(76,175,80,0.2)', p: 2, borderRadius: 2 }}>
                  <ShareIcon sx={{ color: '#4CAF50', fontSize: 32 }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>{completedVideos}</Typography>
                  <Typography variant="body2" color="text.secondary">Ready to Share</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Quick Actions */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Quick Actions</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              component={Link}
              href="/upload"
              variant="contained"
              startIcon={<AddIcon />}
              sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
            >
              New Job Upload
            </Button>
            <Button
              component={Link}
              href="/videos"
              variant="outlined"
              startIcon={<VideocamIcon />}
              sx={{ borderColor: '#FFB347', color: '#FFB347' }}
            >
              View All Videos
            </Button>
            <Button
              component={Link}
              href="/connect"
              variant="outlined"
              startIcon={<ShareIcon />}
              sx={{ borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Connect Social Accounts
            </Button>
          </Box>
        </Box>

        {/* Recent Videos */}
        <Typography variant="h6" sx={{ mb: 2 }}>Recent Videos</Typography>
        {videosLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress sx={{ color: '#FF6B35' }} />
          </Box>
        ) : videosData?.myVideos?.length > 0 ? (
          <Grid container spacing={3}>
            {videosData.myVideos.slice(0, 6).map((video: any) => (
              <Grid key={video._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <VideoCard video={video} />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Card sx={{ bgcolor: 'background.paper', textAlign: 'center', py: 6 }}>
            <VideocamIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>No videos yet</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Upload a job to generate your first video
            </Typography>
            <Button
              component={Link}
              href="/upload"
              variant="contained"
              sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
            >
              Upload Job
            </Button>
          </Card>
        )}
      </Container>
    </Box>
  );
}