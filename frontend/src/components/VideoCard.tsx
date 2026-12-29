'use client';

import { Card, CardContent, CardMedia, Typography, Box, Chip, IconButton, Tooltip } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import ShareIcon from '@mui/icons-material/Share';
import Link from 'next/link';

interface VideoCardProps {
  video: {
    _id: string;
    status: string;
    outputUrl?: string;
    style: string;
    aspectRatio: string;
    createdAt: string;
  };
}

const styleLabels: Record<string, string> = {
  TRANSFORMATION: 'Before/After',
  INSTALL_JOURNEY: 'Install Day',
  MAINTENANCE_RESULT: 'Maintenance',
  REPAIR_REVEAL: 'Repair',
  SYSTEM_UPGRADE: 'Upgrade',
};

const statusColors: Record<string, string> = {
  PENDING: 'rgba(255,179,71,0.2)',
  GENERATING: 'rgba(255,179,71,0.2)',
  COMPLETED: 'rgba(76,175,80,0.2)',
  FAILED: 'rgba(244,67,54,0.2)',
};

const statusTextColors: Record<string, string> = {
  PENDING: '#FFB347',
  GENERATING: '#FFB347',
  COMPLETED: '#4CAF50',
  FAILED: '#F44336',
};

export function VideoCard({ video }: VideoCardProps) {
  const isCompleted = video.status === 'COMPLETED';
  const isGenerating = video.status === 'GENERATING';

  return (
    <Card sx={{ bgcolor: 'background.paper', height: '100%' }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="div"
          sx={{
            aspectRatio: video.aspectRatio === 'R9_16' ? '9/16' : video.aspectRatio === 'R16_9' ? '16/9' : '1/1',
            bgcolor: '#2A2A2A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isCompleted ? (
            <Typography variant="body2" color="text.secondary">Video Preview</Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {isGenerating ? 'Generating...' : video.status}
            </Typography>
          )}
        </CardMedia>
        
        <Chip
          label={video.status}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            bgcolor: statusColors[video.status],
            color: statusTextColors[video.status],
            fontWeight: 600,
            fontSize: '0.7rem',
          }}
        />
        
        <Chip
          label={styleLabels[video.style] || video.style}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            bgcolor: 'rgba(0,0,0,0.6)',
            color: '#fff',
            fontWeight: 500,
          }}
        />
      </Box>
      
      <CardContent sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {new Date(video.createdAt).toLocaleDateString()}
        </Typography>
        
        {isCompleted && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Download">
              <IconButton size="small" component={Link} href={video.outputUrl || '#'}>
                <DownloadIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Share">
              <IconButton size="small">
                <ShareIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}