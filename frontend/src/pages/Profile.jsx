import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {Box,Paper,Typography,Avatar, Stack,Divider,Chip,Tabs,Tab,Alert,} from '@mui/material';
import { Person, Lock, Email, Phone, Business, Badge } from '@mui/icons-material';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';

import {fetchProfileRequest,changePasswordRequest,} from '../redux/authSlice';

const PASSWORD_VALIDATION_SCHEMA = Yup.object({
  currentPassword: Yup.string().required('Current password is required'),

  newPassword: Yup.string()
    .min(6, 'Password must contain at least 6 characters')
    .required('New password is required'),
    
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
    .required('Confirm your new password'),
});

function Profile() {
  const dispatch = useDispatch();
  const { user: profile, profileLoading, passwordLoading } = useSelector(
    (state) => state.auth
  );

  const [userSelectedTab, setUserSelectedTab] = useState(null);
  const activeTab =
    userSelectedTab ??
    (profile?.isTemporaryPassword ? 'security' : 'personal');

  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: PASSWORD_VALIDATION_SCHEMA,
    onSubmit: (values, { resetForm }) => {
      dispatch(
        changePasswordRequest({
          values: {
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          },
          onSuccess: () => {
            resetForm();
            setUserSelectedTab('personal');
          },
        })
      );
    },
  });

  if (profileLoading) {
    return <Loader message="Loading profile..." />;
  }
  const initials = (profile?.name || 'U')
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          My Profile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your personal details and account security
        </Typography>
      </Box>

      {profile?.isTemporaryPassword && (
        <Alert
          severity="warning"
          sx={{ mb: 3, borderRadius: 2.5, fontWeight: 500, fontSize: '0.85rem' }}
        >
          <strong>Security Notice:</strong> You are currently using a temporary
          password (valid for 24 hours). Please use the <strong>Change Password</strong> tab
          below to set your own permanent password.
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '320px 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Paper sx={{ overflow: 'hidden', borderRadius: 3 }}>
          <Box
            sx={{
              height: 84,
              background: 'linear-gradient(135deg, #0f766e 0%, #0d9488 100%)',
            }}
          />

          <Box sx={{ px: 3, pb: 3, mt: -5, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 76,
                height: 76,
                mx: 'auto',
                bgcolor: '#ffffff',
                color: '#0f766e',
                border: '3px solid #ffffff',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.12)',
                fontSize: '1.5rem',
                fontWeight: 700,
              }}
            >
              {initials}
            </Avatar>

            <Typography variant="h6" fontWeight={700} sx={{ mt: 1.5, mb: 1 }}>
              {profile?.name || 'User'}
            </Typography>

            <Chip
              label={profile?.role || 'EMPLOYEE'}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />

            <Divider sx={{ my: 2.5, borderColor: '#e2e8f0' }} />

            <Stack spacing={1.5} sx={{ textAlign: 'left' }}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Email fontSize="small" sx={{ color: '#64748b' }} />
                <Typography variant="body2" color="#334155" noWrap>
                  {profile?.email || '-'}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="center">
                <Phone fontSize="small" sx={{ color: '#64748b' }} />
                <Typography variant="body2" color="#334155">
                  {profile?.phone || '-'}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="center">
                <Business fontSize="small" sx={{ color: '#64748b' }} />
                <Typography variant="body2" color="#334155">
                  {profile?.department || '-'}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="center">
                <Badge fontSize="small" sx={{ color: '#64748b' }} />
                <Typography variant="body2" color="#334155">
                  {profile?.designation || '-'}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Paper>

        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(event, nextTab) => setUserSelectedTab(nextTab)}
            sx={{
              px: 2.5,
              borderBottom: '1px solid #e2e8f0',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
                minHeight: 52,
              },
            }}
          >
            <Tab
              value="personal"
              label="Personal Information"
              icon={<Person fontSize="small" />}
              iconPosition="start"
            />
            <Tab
              value="security"
              label="Change Password"
              icon={<Lock fontSize="small" />}
              iconPosition="start"
            />
          </Tabs>

          <Box sx={{ p: { xs: 2.5, md: 3 } }}>
            {activeTab === 'personal' ? (
              <Box sx={{ width: '100%' }}>
                <Stack spacing={2.5}>
                  <Input
                    label="Full Name"
                    name="name"
                    value={profile?.name || ''}
                    disabled
                  />

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={profile?.email || ''}
                    disabled
                  />

                  <Input
                    label="Phone Number"
                    name="phone"
                    value={profile?.phone || ''}
                    disabled
                  />

                  <Input
                    label="Department"
                    name="department"
                    value={profile?.department || ''}
                    disabled
                  />

                  <Input
                    label="Designation"
                    name="designation"
                    value={profile?.designation || ''}
                    disabled
                  />
                </Stack>
              </Box>
            ) : (
              <Box
                component="form"
                onSubmit={passwordFormik.handleSubmit}
                sx={{ width: '100%' }}
              >
                <Stack spacing={2.5}>
                  <Input
                    label="Current Password"
                    name="currentPassword"
                    type="password"
                    required
                    value={passwordFormik.values.currentPassword}
                    onChange={passwordFormik.handleChange}
                    onBlur={passwordFormik.handleBlur}

                    error={
                      passwordFormik.touched.currentPassword &&
                      Boolean(passwordFormik.errors.currentPassword)
                    }
                    helperText={
                      passwordFormik.touched.currentPassword &&
                      passwordFormik.errors.currentPassword
                    }
                  />

                  <Input
                    label="New Password"
                    name="newPassword"
                    type="password"
                    required
                    value={passwordFormik.values.newPassword}
                    onChange={passwordFormik.handleChange}
                    onBlur={passwordFormik.handleBlur}

                    error={
                      passwordFormik.touched.newPassword &&
                      Boolean(passwordFormik.errors.newPassword)
                    }
                    helperText={
                      passwordFormik.touched.newPassword &&
                      passwordFormik.errors.newPassword
                    }
                  />

                  <Input
                    label="Confirm New Password"
                    name="confirmPassword"
                    type="password"
                    required
                    value={passwordFormik.values.confirmPassword}
                    onChange={passwordFormik.handleChange}
                    onBlur={passwordFormik.handleBlur}
                    
                    error={
                      passwordFormik.touched.confirmPassword &&
                      Boolean(passwordFormik.errors.confirmPassword)
                    }
                    helperText={
                      passwordFormik.touched.confirmPassword &&
                      passwordFormik.errors.confirmPassword
                    }
                  />

                  <Box sx={{ pt: 0.5 }}>
                    <Button type="submit" loading={passwordLoading}>
                      Update Password
                    </Button>
                  </Box>
                </Stack>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default Profile;
