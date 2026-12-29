'use client';

import { Box, Container, Typography, Button } from '@mui/material';
import { JobUploadForm } from '@/components/JobUploadForm';
import Link from 'next/link';

export default function UploadPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip
            </Typography>
            <Button component={Link} href="/dashboard" variant="text" sx={{ color: 'text.secondary' }}>
              ← Back to Dashboard
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <JobUploadForm />
      </Container>
    </Box>
  );
}