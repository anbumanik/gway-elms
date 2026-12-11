import {
  ApartmentRounded,
  BadgeRounded,
  EmailRounded,
  LockResetRounded,
  PersonRounded,
  PhoneRounded,
  VerifiedUserRounded,
} from '@mui/icons-material';
import {
  Alert,
  Avatar,
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { useFormik } from 'formik';
import { useEffect } from 'react';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import {
  changePasswordRequest,
  fetchProfileRequest,
} from '../redux/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';

interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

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
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const { user: profile, profileLoading, passwordLoading } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  const passwordFormik = useFormik<PasswordFormValues>({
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
          },
        }),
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
      <Box sx={{ mb: 2.5 }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: 'text.primary' }}
        >
          My Profile
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Account overview and security settings
        </Typography>
      </Box>

      {profile?.isTemporaryPassword && (
        <Alert
          severity="warning"
          sx={{ mb: 2.5, borderRadius: '8px', fontWeight: 500, fontSize: '0.85rem' }}
        >
          <strong>Security Notice:</strong> You are currently using a temporary
          password (valid for 24 hours). Please use the{' '}
          <strong>Update Password</strong> panel below to set your own permanent
          password.
        </Alert>
      )}

      <Paper
        sx={{
          mb: 3,
          borderRadius: '10px',
          overflow: 'hidden',
          border: `1px solid ${BLUE_PALETTE[200]}`,
          background: `linear-gradient(120deg, ${BLUE_PALETTE[950]} 0%, ${BLUE_PALETTE[800]} 55%, ${BLUE_PALETTE[600]} 100%)`,
          color: '#ffffff',
          p: { xs: 2.5, md: 3 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.2 }}>
            <Avatar
              sx={{
                width: 68,
                height: 68,
                borderRadius: '10px',
                bgcolor: BLUE_PALETTE[500],
                color: '#ffffff',
                border: `2px solid ${BLUE_PALETTE[200]}`,
                fontSize: '1.5rem',
                fontWeight: 800,
                boxShadow: '0 8px 20px rgba(0, 14, 36, 0.35)',
              }}
            >
              {initials}
            </Avatar>

            <Box>
              <Stack
                direction="row"
                spacing={1.2}
                sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#ffffff' }}>
                  {profile?.name || 'User'}
                </Typography>
                <Chip
                  icon={
                    <VerifiedUserRounded
                      sx={{ fontSize: 15, color: `${BLUE_PALETTE[100]} !important` }}
                    />
                  }
                  label={profile?.role || 'EMPLOYEE'}
                  size="small"
                  sx={{
                    height: 24,
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    bgcolor: 'rgba(255, 255, 255, 0.14)',
                    color: '#ffffff',
                    border: `1px solid ${BLUE_PALETTE[300]}`,
                  }}
                />
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 0.6, sm: 2.5 }}
                sx={{ color: BLUE_PALETTE[100] }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                  <ApartmentRounded sx={{ fontSize: 16, color: BLUE_PALETTE[300] }} />
                  <Typography variant="body2" sx={{ color: BLUE_PALETTE[50] }}>
                    {profile?.department || 'Not Assigned'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                  <BadgeRounded sx={{ fontSize: 16, color: BLUE_PALETTE[300] }} />
                  <Typography variant="body2" sx={{ color: BLUE_PALETTE[50] }}>
                    {profile?.designation || 'Not Assigned'}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>

          <Stack
            spacing={0.8}
            sx={{
              bgcolor: 'rgba(0, 14, 36, 0.35)',
              border: `1px solid ${BLUE_PALETTE[400]}`,
              borderRadius: '8px',
              px: 2,
              py: 1.3,
              minWidth: { xs: '100%', md: 260 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EmailRounded sx={{ fontSize: 16, color: BLUE_PALETTE[200] }} />
              <Typography variant="body2" sx={{ color: '#ffffff' }} noWrap>
                {profile?.email || '-'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PhoneRounded sx={{ fontSize: 16, color: BLUE_PALETTE[200] }} />
              <Typography variant="body2" sx={{ color: '#ffffff' }}>
                {profile?.phone || '-'}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.15fr 0.85fr' },
          gap: 3,
          alignItems: 'stretch',
        }}
      >
        <Paper
          sx={{
            p: { xs: 2.5, md: 3 },
            borderRadius: '10px',
            border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '6px',
                bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
                color: isDark ? BLUE_PALETTE[200] : BLUE_PALETTE[600],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
              }}
            >
              <PersonRounded fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, color: 'text.primary' }}
              >
                Personal &amp; Work Details
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Read-only organization profile information
              </Typography>
            </Box>
          </Box>

          <Divider
            sx={{
              mb: 2.5,
              borderColor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100],
            }}
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2.2,
            }}
          >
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

            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2' } }}>
              <Input
                label="Designation"
                name="designation"
                value={profile?.designation || ''}
                disabled
              />
            </Box>
          </Box>
        </Paper>

        <Paper
          sx={{
            p: { xs: 2.5, md: 3 },
            borderRadius: '10px',
            border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '6px',
                bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
                color: isDark ? BLUE_PALETTE[200] : BLUE_PALETTE[600],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
              }}
            >
              <LockResetRounded fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, color: 'text.primary' }}
              >
                Update Password
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Keep your account secure with a strong password
              </Typography>
            </Box>
          </Box>

          <Divider
            sx={{
              mb: 2.5,
              borderColor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100],
            }}
          />

          <Box
            component="form"
            onSubmit={passwordFormik.handleSubmit}
            sx={{ width: '100%' }}
          >
            <Stack spacing={2.2}>
              <Input
                label="Current Password"
                name="currentPassword"
                type="password"
                required
                value={passwordFormik.values.currentPassword}
                onChange={passwordFormik.handleChange}
                onBlur={passwordFormik.handleBlur}
                error={Boolean(
                  passwordFormik.touched.currentPassword &&
                    passwordFormik.errors.currentPassword,
                )}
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
                error={Boolean(
                  passwordFormik.touched.newPassword &&
                    passwordFormik.errors.newPassword,
                )}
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
                error={Boolean(
                  passwordFormik.touched.confirmPassword &&
                    passwordFormik.errors.confirmPassword,
                )}
                helperText={
                  passwordFormik.touched.confirmPassword &&
                  passwordFormik.errors.confirmPassword
                }
              />

              <Box sx={{ pt: 0.5 }}>
                <Button type="submit" fullWidth loading={passwordLoading}>
                  Update Password
                </Button>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default Profile;
