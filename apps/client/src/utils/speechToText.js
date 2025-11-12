// Speech-to-Text Utility
// Converts speech/audio to text using Web Speech API

/**
 * Check if Speech Recognition API is available
 * @returns {boolean} True if Speech Recognition is supported
 */
export const isSpeechRecognitionSupported = () => {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
}

/**
 * Get Speech Recognition instance
 * @returns {SpeechRecognition} Speech Recognition instance
 */
export const getSpeechRecognition = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  
  if (!SpeechRecognition) {
    throw new Error('Speech Recognition API is not supported in this browser')
  }
  
  const recognition = new SpeechRecognition()
  recognition.continuous = true // Allow continuous speech
  recognition.interimResults = true // Show interim results for better UX
  recognition.lang = 'en-US'
  
  return recognition
}

/**
 * Start speech recognition and return transcribed text
 * @param {Function} onResult - Callback with transcribed text (optional - can set handlers directly)
 * @param {Function} onError - Error callback (optional - can set handlers directly)
 * @returns {SpeechRecognition} Recognition instance
 */
export const startSpeechRecognition = (onResult, onError) => {
  const recognition = getSpeechRecognition()
  
  // Set up error handler if provided
  if (onError) {
    recognition.onerror = (event) => {
      let errorMessage = 'Speech recognition failed'
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.'
          break
        case 'audio-capture':
          errorMessage = 'No microphone found. Please check your microphone.'
          break
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow microphone access.'
          break
        case 'network':
          errorMessage = 'Network error. Please check your connection.'
          break
        default:
          errorMessage = `Speech recognition error: ${event.error}`
      }
      
      onError(new Error(errorMessage))
    }
  }
  
  // Set up result handler if provided (for simple use case)
  if (onResult) {
    recognition.onresult = (event) => {
      // Combine all results for continuous speech
      let finalTranscript = ''
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        }
      }
      
      // Only call onResult with final transcript (when user stops speaking)
      if (finalTranscript.trim()) {
        onResult(finalTranscript.trim())
      }
    }
  }
  
  recognition.start()
  return recognition
}

/**
 * Stop speech recognition
 * @param {SpeechRecognition} recognition - Recognition instance to stop
 */
export const stopSpeechRecognition = (recognition) => {
  if (recognition) {
    recognition.stop()
  }
}

