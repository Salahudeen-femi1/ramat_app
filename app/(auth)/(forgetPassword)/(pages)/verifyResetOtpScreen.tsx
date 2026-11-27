import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useFormik } from 'formik'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native'
import * as Yup from 'yup'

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

export default function VerifyResetOtpScreen() {
  const { height } = useWindowDimensions()
  const { email: emailParam } = useLocalSearchParams<{ email?: string | string[] }>()
  const email = Array.isArray(emailParam) ? emailParam[0] : emailParam
  const [focused, setFocused] = useState(false)

  const formik = useFormik({
    initialValues: { otp: '' },
    validationSchema: Yup.object({
      otp: Yup.string().required('Verification code is required').length(4, 'Code must be 4 digits'),
    }),
    onSubmit: ({ otp }) => {
      if (!email) {
        formik.setStatus('Email is missing. Please request a new verification code.')
        return
      }

      router.push({
        pathname: '/(auth)/(forgetPassword)/(pages)/resetPasswrodScreen',
        params: { email, otp },
      })
    },
  })

  const fieldStyle = [
    styles.field,
    focused && styles.fieldFocused,
    !!(formik.touched.otp && formik.errors.otp) && styles.fieldError,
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
          <Text style={styles.title}>Verification Code</Text>
          <Text style={styles.subtitle}>
            Enter the 4-digit code sent to {email || 'your email'} to continue.
          </Text>

          <View style={styles.fields}>
            <View style={fieldStyle}>
              <Ionicons name='key-outline' size={20} color={C.subtle} />
              <TextInput
                style={styles.input}
                placeholder='4-digit code'
                placeholderTextColor={C.placeholder}
                keyboardType='number-pad'
                maxLength={4}
                autoComplete='one-time-code'
                returnKeyType='done'
                onSubmitEditing={() => formik.handleSubmit()}
                value={formik.values.otp}
                onChangeText={(value) => formik.setFieldValue('otp', value.replace(/\D/g, ''))}
                onBlur={(event) => {
                  formik.handleBlur('otp')(event)
                  setFocused(false)
                }}
                onFocus={() => setFocused(true)}
              />
            </View>
            {formik.touched.otp && formik.errors.otp ? (
              <Text style={styles.errorText}>{formik.errors.otp}</Text>
            ) : null}
            {formik.status ? <Text style={styles.errorText}>{formik.status}</Text> : null}
          </View>

          <Pressable
            accessibilityRole='button'
            onPress={() => formik.handleSubmit()}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.primaryButtonText}>Continue</Text>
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
  primaryButton: {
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
  buttonPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  primaryButtonText: { fontFamily: F.semibold, fontSize: 16, color: '#FDFBF7' },
  backButton: { alignItems: 'center', padding: 14 },
  backText: { color: C.primary, fontFamily: F.semibold, fontSize: 14 },
})
