import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {Box,Card,CardContent,Typography,InputAdornment,IconButton,Alert,Stack,} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import Input from '../components/common/Input';
import Button from '../components/common/Button';

import { loginRequest } from '../redux/authSlice';

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),

  password: Yup.string()
    .min(6, 'Password must contain at least 6 characters')
    .required('Password is required'),
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const formik = useFormik({
    initialValues: {

      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: (values) => {
      const onSuccess = () => navigate('/dashboard');

      dispatch(
        loginRequest({
          values: { email: values.email.trim(), password: values.password },
          onSuccess,
        })
      );
    },
  });

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: '#d9e4f0',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 400,
          borderRadius: 3,
          border: '1px solid #cbd5e1',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
        }}
      >
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography
              variant="h5"
              fontWeight={700}
              color="primary.main"
              sx={{ fontSize: '1.35rem', letterSpacing: '-0.02em' }}
            >
              ELMS
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, fontSize: '0.82rem' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={formik.handleSubmit}>
            <Stack spacing={2.2}>
              <Input
                label="Email Address"
                name="email"
                type="email"
                placeholder="Enter the Email"
                required
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                helperText={formik.touched.password && formik.errors.password}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePassword}
                          edge="end"
                          type="button"
                          size="small"
                        >
                          {showPassword ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                loading={loading}
                sx={{ mt: 0.5, py: 1.1, fontSize: '0.9rem', fontWeight: 600 }}
              >
                Sign In
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
