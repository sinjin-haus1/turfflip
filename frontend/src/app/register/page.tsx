'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { gql, useMutation } from '@apollo/client';
import { Box, Container, TextField, Button, Typography, Card, CardContent, Alert, CircularProgress, MenuItem, Grid } from '@mui/material';
import Link from 'next/link';

const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      account {
        _id
        email
        businessName
        turfSpecialty
      }
    }
  }
`;

const specialties = [
  { value: 'residential', label: 'Residential Turf Installation' },
  { value: 'commercial', label: 'Commercial Turf Install' },
  { value: 'multifamily', label: 'Multifamily / Property Mgmt' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    turfSpecialty: 'residential',
  });
  const [error, setError] = useState('');

  const [register, { loading }] = useMutation(REGISTER_MUTATION, {
    onCompleted: (data) => {
      localStorage.setItem('turfflip_token', data.register.token);
      localStorage.setItem('turfflip_user', JSON.stringify(data.register.account));
      router.push('/dashboard');
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    register({
      variables: {
        input: {
          email: formData.email,
          password: formData.password,
          businessName: formData.businessName,
          turfSpecialty: formData.turfSpecialty,
        },
      },
    });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', py: 4 }}>
      <Container maxWidth="sm">
        <Card sx={{ bgcolor: 'background.paper' }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" sx={{ mb: 1, textAlign: 'center', fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip
            </Typography>
            <Typography variant="h5" sx={{ mb: 4, textAlign: 'center' }}>
              Create Your Account
            </Typography>
            
            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
            
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Business Name"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                required
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                select
                label="Turf Specialty"
                value={formData.turfSpecialty}
                onChange={(e) => setFormData({ ...formData, turfSpecialty: e.target.value })}
                required
                sx={{ mb: 2 }}
              >
                {specialties.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    fullWidth
                    label="Confirm"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                </Grid>
              </Grid>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ mt: 3, bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
              >
                {loading ? <CircularProgress size={24} /> : 'Create Account'}
              </Button>
            </Box>
            
            <Typography variant="body2" sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: '#FF6B35' }}>
                Sign in
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}