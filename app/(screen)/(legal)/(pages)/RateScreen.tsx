import { image } from '@/app/constants/image';
import { rateApp } from '@/services/authServices';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { showErrorToast, showSuccessToast } from '@/helper/toast';
import { router } from 'expo-router';

const ratingLabels = {
  1: 'Very poor',
  2: 'Poor',
  3: 'Okay',
  4: 'Good',
  5: 'Excellent',
} as const;

const RateScreen = () => {
  const [rating, setRating] = React.useState(0);
  const [text, setText] = React.useState('');

  const ratingMutation = useMutation({
    mutationFn: (data: { stars: number; review: string }) => rateApp(data),
    onSuccess: () => {
      showSuccessToast('Thanks for your feedback!');
      setRating(0);
      setText('');
      router.back();
    },
    onError: () => {
      showErrorToast('Unable to submit your rating. Please try again.');
    },
  });

  const trimmedReview = text.trim();
  const isSubmitDisabled = rating === 0 || ratingMutation.isPending || !trimmedReview;
  const currentRatingLabel = rating > 0 ? ratingLabels[rating as keyof typeof ratingLabels] : 'Tap a star to rate your experience';

  const handleSubmit = () => {
    if (rating === 0) {
      showErrorToast('Please select a star rating before submitting.');
      return;
    }

    const review = trimmedReview;
    if (!review) {
      showErrorToast('Please add a short review before submitting.');
      return;
    }

    ratingMutation.mutate({ stars: rating, review });
  };

  return (
    <ScrollView className='flex-1 bg-white' contentContainerStyle={{ paddingBottom: 24 }}>
      <Image
        source={image.loginbag}
        resizeMode='contain'
        className='w-[120px] h-[120px] mx-auto mt-10 mb-6'
      />

      <Text className='font-poppinsSemiBold text-[22px] mb-4 text-center text-primary'>Enjoying Ramat Pickup?</Text>
      <Text className='font-poppinsRegular text-[18px] text-center mx-auto w-[90%] max-w-[340px] text-black/60'>We&apos;d love to hear what you think. Rate your experience with Ramat Pickup!</Text>

      <View className='flex-row justify-center items-center mt-8 gap-3'>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            activeOpacity={0.8}
            onPress={() => setRating(star)}
            accessibilityRole='button'
            accessibilityLabel={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={40}
              color={star <= rating ? '#2D5A27' : '#B8C5B0'}
            />
          </TouchableOpacity>
        ))}
      </View>

      <Text className='font-poppinsRegular text-[16px] text-center text-black/60 mt-5'>
        {currentRatingLabel}
      </Text>

      <View style={styles.container}>
        <TextInput
          style={styles.textArea}
          underlineColorAndroid='transparent'
          placeholder='Tell us what worked well or what could be better...'
          placeholderTextColor='#7A7A7A'
          numberOfLines={6}
          multiline
          value={text}
          maxLength={500}
          autoCapitalize='sentences'
          textAlignVertical='top'
          onChangeText={setText}
        />
        <Text className='mt-2 text-right text-[12px] text-black/50'>{trimmedReview.length}/500</Text>
      </View>

      <Pressable
        className='bg-primary py-4 px-6 m-5 rounded-[30px] mt-6'
        onPress={handleSubmit}
        disabled={isSubmitDisabled}
        style={({ pressed }) => ({
          opacity: pressed || isSubmitDisabled ? 0.7 : 1,
        })}
      >
        <View className='flex-row items-center justify-center'>
          {ratingMutation.isPending ? (
            <ActivityIndicator size='small' color='#fff' />
          ) : null}
          <Text className='font-poppinsSemiBold text-[16px] text-center text-white ml-2'>
            {ratingMutation.isPending ? 'Submitting...' : 'Submit Rating'}
          </Text>
        </View>
      </Pressable>
    </ScrollView>
  );
};

export default RateScreen;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  textArea: {
    minHeight: 150,
    borderWidth: 1,
    borderColor: '#D9E0D5',
    backgroundColor: '#F7F9F5',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    color: '#171717',
    fontSize: 15,
    lineHeight: 22,
  },
});