'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { gql, useMutation } from '@apollo/client';
import {
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  MenuItem,
  Alert,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';

const CREATE_JOB_MUTATION = gql`
  mutation CreateTurfJob($input: CreateTurfJobInput!) {
    createTurfJob(input: $input) {
      _id
      jobType
      turfMaterial
      yardStyle
      description
      location
    }
  }
`;

const GENERATE_VIDEO_MUTATION = gql`
  mutation GenerateVideo($input: GenerateVideoInput!) {
    generateVideo(input: $input) {
      _id
      status
    }
  }
`;

const jobTypes = [
  { value: 'INSTALL', label: 'New Install' },
  { value: 'REPLACE', label: 'Replace' },
  { value: 'REPAIR', label: 'Repair' },
  { value: 'REFRESH', label: 'Refresh' },
  { value: 'PET_FRIENDLY', label: 'Pet Friendly' },
  { value: 'CUSTOM_COLOR', label: 'Custom Color' },
];

const turfMaterials = [
  { value: 'POLYETHYLENE', label: 'Polyethylene' },
  { value: 'POLYPROPYLENE', label: 'Polypropylene' },
  { value: 'NYLON', label: 'Nylon' },
  { value: 'RUBBER', label: 'Rubber' },
  { value: 'RECYCLED', label: 'Recycled' },
  { value: 'BLENDED', label: 'Blended' },
];

const yardStyles = [
  { value: 'SMALL_PATIO', label: 'Small Patio' },
  { value: 'COURTYARD', label: 'Courtyard' },
  { value: 'FULL_BACKYARD', label: 'Full Backyard' },
  { value: 'DOG_PARK', label: 'Dog Park' },
  { value: 'ROOFTOP', label: 'Rooftop' },
  { value: 'COMMERCIAL', label: 'Commercial' },
];

const videoStyles = [
  { value: 'TURF_REVEAL', label: 'Turf Reveal' },
  { value: 'DRONE_TRANSFORM', label: 'Drone Transform' },
  { value: 'SEAM_DETAIL', label: 'Seam Detail' },
  { value: 'PET_FRIENDLY', label: 'Pet Friendly' },
  { value: 'BEFORE_AFTER', label: 'Before/After' },
  { value: 'FULL_YARD_REVEAL', label: 'Full Yard Reveal' },
];

const aspectRatios = [
  { value: 'R9_16', label: '9:16 (TikTok/Reels/Shorts)' },
  { value: 'R1_1', label: '1:1 (Square)' },
  { value: 'R16_9', label: '16:9 (YouTube)' },
];

export function JobUploadForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    jobType: 'INSTALL',
    turfMaterial: 'POLYETHYLENE',
    yardStyle: 'FULL_BACKYARD',
    description: '',
    location: '',
    beforeImageUrl: '',
    afterImageUrl: '',
    videoStyle: 'BEFORE_AFTER',
    aspectRatio: 'R9_16',
  });
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const [createJob, { loading: jobLoading }] = useMutation(CREATE_JOB_MUTATION, {
    onError: (err) => setError(err.message),
  });

  const [generateVideo, { loading: videoLoading }] = useMutation(GENERATE_VIDEO_MUTATION, {
    onCompleted: () => {
      router.push('/videos');
    },
    onError: (err) => setError(err.message),
  });

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleImageUrlChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleNext = () => {
    setStep(2);
  };

  const handleSubmit = async () => {
    setError('');
    
    try {
      const { data } = await createJob({
        variables: {
          input: {
            jobType: formData.jobType,
            turfMaterial: formData.turfMaterial,
            yardStyle: formData.yardStyle,
            description: formData.description,
            location: formData.location,
            beforeImageUrl: formData.beforeImageUrl || undefined,
            afterImageUrl: formData.afterImageUrl || undefined,
          },
        },
      });

      if (data?.createTurfJob) {
        await generateVideo({
          variables: {
            input: {
              turfJobId: data.createTurfJob._id,
              beforeImageUrl: formData.beforeImageUrl || 'https://placeholder.com/before.jpg',
              afterImageUrl: formData.afterImageUrl || 'https://placeholder.com/after.jpg',
              style: formData.videoStyle,
              aspectRatio: formData.aspectRatio,
            },
          },
        });
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loading = jobLoading || videoLoading;

  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 3 }}>Upload Turf Job</Typography>
        
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        
        {loading && (
          <LinearProgress sx={{ mb: 3, '& .MuiLinearProgress-bar': { bgcolor: '#FF6B35' } }} />
        )}

        {/* Step 1: Job Details */}
        {step === 1 && (
          <>
            <Box sx={{ display: 'grid', gap: 3 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                <TextField
                  select
                  label="Job Type"
                  value={formData.jobType}
                  onChange={handleChange('jobType')}
                >
                  {jobTypes.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                
                <TextField
                  select
                  label="Turf Material"
                  value={formData.turfMaterial}
                  onChange={handleChange('turfMaterial')}
                >
                  {turfMaterials.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                
                <TextField
                  select
                  label="Yard Style"
                  value={formData.yardStyle}
                  onChange={handleChange('yardStyle')}
                >
                  {yardStyles.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
              
              <TextField
                label="Location"
                value={formData.location}
                onChange={handleChange('location')}
                placeholder="e.g., 123 Main St, Brooklyn, NY"
              />
              
              <TextField
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                multiline
                rows={3}
                placeholder="e.g., 1,200 sq ft backyard in olive poly turf, 6 tons of base installed"
              />
            </Box>
            
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleNext}
                sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
              >
                Next: Video Settings
              </Button>
            </Box>
          </>
        )}

        {/* Step 2: Images & Video Settings */}
        {step === 2 && (
          <>
            <Typography variant="h6" sx={{ mb: 2 }}>Before/After Images</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter image URLs (or upload to Cloudinary in production)
            </Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 4 }}>
              <TextField
                label="Before Image URL"
                value={formData.beforeImageUrl}
                onChange={handleImageUrlChange('beforeImageUrl')}
                placeholder="https://..."
              />
              <TextField
                label="After Image URL"
                value={formData.afterImageUrl}
                onChange={handleImageUrlChange('afterImageUrl')}
                placeholder="https://..."
              />
            </Box>
            
            <Typography variant="h6" sx={{ mb: 2 }}>Video Settings</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                select
                label="Video Style"
                value={formData.videoStyle}
                onChange={handleChange('videoStyle')}
              >
                {videoStyles.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
              
              <TextField
                select
                label="Aspect Ratio"
                value={formData.aspectRatio}
                onChange={handleChange('aspectRatio')}
              >
                {aspectRatios.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                onClick={() => setStep(1)}
                sx={{ borderColor: 'rgba(255,255,255,0.3)' }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Video'}
              </Button>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
}