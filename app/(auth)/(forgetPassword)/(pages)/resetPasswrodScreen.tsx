import { Ionicons } from '@expo/vector-icons'
import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useFormik } from 'formik'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native'
import * as Yup from 'yup'
import type { AxiosError } from 'axios'

import { showErrorToast, showSuccessToast } from '@/helper/toast'
import { resetPassword } from '@/services/authServices'

const C = {
  primary: '#2D5A27',
  text: '#1B241A',
  subtle: '#6C7468',
  border: '#E6E1D3',
  placeholder: '#8A9285',
}

const F = {
  regular: 'Poppins_400Regular',
  semibold: 'Poppins_600SemiBold',
}

export default function ResetPasswordScreen() {
  const { height } = useWindowDimensions()
  const { email: emailParam, otp: otpParam } = useLocalSearchParams<{
    email?: string | string[]
    otp?: string | string[]
  }>()
  const email = Array.isArray(emailParam) ? emailParam[0] : emailParam
  const otp = Array.isArray(otpParam) ? otpParam[0] : otpParam
  const [focused, setFocused] = useState<'password' | 'confirmPassword' | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const mutation = useMutation<
    unknown,
    AxiosError<{ message?: string }>,
    { email: string; otp: string; newPassword: string }
  >({
    mutationFn: resetPassword,
    onSuccess: () => {
      showSuccessToast('Password reset successfully. Please log in.')
      router.replace('/(auth)/(login)')
    },
    onError: (error) => {
      showErrorToast(error.response?.data?.message || error.message || 'Password reset failed.')
    },
  })

  const formik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      password: Yup.string().required('New password is required').min(8, 'Password must be at least 8 characters'),
      confirmPassword: Yup.string()
        .required('Please confirm your password')
        .oneOf([Yup.ref('password')], 'Passwords must match'),
    }),
    onSubmit: (values) => {
      if (!email || !otp) {
        showErrorToast('Email or verification code is missing. Please restart password recovery.')
        return
      }

      mutation.mutate({
        email,
        otp,
        newPassword: values.password,
      })
    },
  })

  const fieldStyle = (name: 'password' | 'confirmPassword') => [
    styles.field,
    focused === name && styles.fieldFocused,
    !!(formik.touched[name] && formik.errors[name]) && styles.fieldError,
  ]

  return (
    <View className='flex-1'>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.sheetWrap, { top: Math.min(262, height * 0.31) }]}
      >
        <ScrollView
          style={styles.sheet}
          contentContainerStyle={[styles.sheetContent, { flexGrow: 1 }]}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Create a new password for {email || 'your account'}.
          </Text>

          <View style={styles.fields}>
            <View style={fieldStyle('password')}>
              <Ionicons name='lock-closed-outline' size={20} color={C.subtle} />
              <TextInput
                style={styles.input}
                placeholder='New password'
                placeholderTextColor={C.placeholder}
                secureTextEntry={!showPassword}
                autoCapitalize='none'
                autoCorrect={false}
                textContentType='newPassword'
                autoComplete='new-password'
                returnKeyType='next'
                value={formik.values.password}
                onChangeText={formik.handleChange('password')}
                onBlur={(event) => {
                  formik.handleBlur('password')(event)
                  setFocused(null)
                }}
                onFocus={() => setFocused('password')}
              />
              <Pressable
                accessibilityRole='button'
                accessibilityLabel={showPassword ? 'Hide new password' : 'Show new password'}
                onPress={() => setShowPassword((visible) => !visible)}
                hitSlop={8}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.subtle} />
              </Pressable>
            </View>
            {formik.touched.password && formik.errors.password ? (
              <Text style={styles.errorText}>{formik.errors.password}</Text>
            ) : null}

            <View style={fieldStyle('confirmPassword')}>
              <Ionicons name='lock-closed-outline' size={20} color={C.subtle} />
              <TextInput
                style={styles.input}
                placeholder='Confirm new password'
                placeholderTextColor={C.placeholder}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize='none'
                autoCorrect={false}
                textContentType='newPassword'
                autoComplete='new-password'
                returnKeyType='done'
                onSubmitEditing={() => formik.handleSubmit()}
                value={formik.values.confirmPassword}
                onChangeText={formik.handleChange('confirmPassword')}
                onBlur={(event) => {
                  formik.handleBlur('confirmPassword')(event)
                  setFocused(null)
                }}
                onFocus={() => setFocused('confirmPassword')}
              />
              <Pressable
                accessibilityRole='button'
                accessibilityLabel={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}
                onPress={() => setShowConfirmPassword((visible) => !visible)}
                hitSlop={8}
              >
                <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.subtle} />
              </Pressable>
            </View>
            {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
              <Text style={styles.errorText}>{formik.errors.confirmPassword}</Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole='button'
            onPress={() => formik.handleSubmit()}
            disabled={mutation.isPending}
            style={({ pressed }) => [
              styles.resetButton,
              (pressed || mutation.isPending) && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Text style={styles.resetText}>{mutation.isPending ? 'Resetting...' : 'Reset Password'}</Text>
          </Pressable>

          <Pressable accessibilityRole='button' onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  sheetWrap: { position: 'absolute', left: 0, right: 0, top: 262, bottom: 0, zIndex: 1, elevation: 12 },
  sheet: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    shadowColor: '#0A1808',
    shadowOpacity: 0.14,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
  },
  sheetContent: { paddingHorizontal: 28, paddingTop: 28, paddingBottom: 40 },
  title: { color: C.text, fontFamily: F.semibold, fontSize: 22 },
  subtitle: { color: C.subtle, fontFamily: F.regular, fontSize: 14, lineHeight: 21, marginTop: 8 },
  fields: { marginTop: 20, gap: 12 },
  field: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 14,
    gap: 12,
  },
  fieldFocused: {
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  fieldError: { borderColor: '#D94C47' },
  input: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.text, paddingVertical: 0 },
  errorText: { color: '#D94C47', fontFamily: F.regular, fontSize: 12, marginTop: -8 },
  resetButton: {
    height: 60,
    borderRadius: 30,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: C.primary,
    shadowOpacity: 0.32,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  resetText: { fontFamily: F.semibold, fontSize: 16, color: '#FDFBF7' },
  backButton: { alignItems: 'center', padding: 14 },
  backText: { color: C.primary, fontFamily: F.semibold, fontSize: 14 },
})
