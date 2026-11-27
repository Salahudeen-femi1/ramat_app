import { View, Text, KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions, ScrollView, TextInput, Pressable, Image } from 'react-native'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useMutation } from '@tanstack/react-query'
import { forgotPassword } from '@/services/authServices'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { image } from '@/app/constants/image'

const C = {
  primary: '#2D5A27',
  background: '#FDFBF7',
  text: '#1B241A',
  muted: '#5E6A5A',
  subtle: '#6C7468',
  border: '#E6E1D3',
  placeholder: '#8A9285',
  amberSoft: '#FBEBC8',
  amber: '#C47F0A',
}

const F = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
}

export default function Forgotten_password() {
  const { height } = useWindowDimensions()
  const headerHeight = Math.min(262, height * 0.31)
  const [focused, setFocused] = useState<'email' | null>(null)

  const mutation = useMutation<unknown, Error, { email: string }>({
    mutationFn: forgotPassword,
    onSuccess: (_response, variables) => {
      router.push({
        pathname: '/(auth)/(forgetPassword)/(pages)/verifyResetOtpScreen',
        params: { email: variables.email },
      })
    },
  })

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Email is required'),
    }),
    onSubmit: (value) => {
      mutation.mutate({ email: value.email })
    },
  })

  const fieldStyle = (name: 'email') => [
    styles.field,
    focused === name && styles.fieldFocused,
    !!(formik.touched[name] && formik.errors[name]) && { borderColor: '#D94C47' },
  ] as const

  return (
    <View className='flex-1'>
      <Image
        source={image.forgotlock}
        resizeMode="cover"
        style={[styles.headerImage, { height: headerHeight }]}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.sheetWrap, { top: headerHeight }]}
      >
        <ScrollView
          style={styles.sheet}
          contentContainerStyle={[styles.sheetContent, { flexGrow: 1 }]}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>
            Forgot <Text style={{ color: C.primary }}>Password?</Text>
          </Text>
          <Text style={styles.subtitle}>Enter the email linked to your account to receive an OTP.</Text>

          <View style={styles.fields}>
            <View style={fieldStyle('email')}>
              <Ionicons name='mail-outline' size={20} color={C.subtle} />
              <TextInput
                style={styles.input}
                placeholder='Email address'
                placeholderTextColor={C.placeholder}
                keyboardType='email-address'
                textContentType='emailAddress'
                autoComplete='email'
                autoCapitalize='none'
                autoCorrect={false}
                spellCheck={false}
                returnKeyType='done'
                onSubmitEditing={() => formik.handleSubmit()}
                value={formik.values.email}
                onChangeText={formik.handleChange('email')}
                onBlur={(event) => {
                  formik.handleBlur('email')(event)
                  setFocused(null)
                }}
                onFocus={() => setFocused('email')}
              />
            </View>

            {formik.touched.email && formik.errors.email ? (
              <Text style={styles.errorText}>{formik.errors.email}</Text>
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
            className='bg-primary rounded-[30px] mt-5 py-2 h-[60px] justify-center font-poppinsSemiBold shadow-inherit elevation-[8px] items-center'
          >
            <Text style={styles.resetText}>{mutation.isPending ? 'Submitting...' : 'Submit'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  sheetWrap: { position: 'absolute', left: 0, right: 0, top: 262, bottom: 0, zIndex: 1, elevation: 12 },
  headerImage: { position: 'absolute', top: 0, left: 0, right: 0, width: '100%' },
  errorText: { color: '#D94C47', fontFamily: F.regular, fontSize: 12, marginTop: -4 },
  field: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 6,
    gap: 12,
  },
  fieldFocused: {
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  resetButton: {
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2D5A27',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2D5A27',
    shadowOpacity: 0.32,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  resetText: { fontFamily: F.semibold, fontSize: 16, color: '#FDFBF7' },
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
  fields: { marginTop: 20, gap: 12 },
  input: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.text, paddingVertical: 0 },

  title: { fontFamily: F.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.9, color: C.text },
  subtitle: { marginTop: 6, fontFamily: F.regular, fontSize: 14.5, color: C.muted },
})