// Voice Recorder Utility
// Handles browser microphone access and voice recording

/**
 * Request microphone permission from the browser
 * @returns {Promise<MediaStream>} Media stream if permission granted
 */
export const requestMicrophonePermission = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    return stream
  } catch (error) {
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      throw new Error('Microphone permission denied. Please allow microphone access in your browser settings.')
    } else if (error.name === 'NotFoundError') {
      throw new Error('No microphone found. Please connect a microphone and try again.')
    } else {
      throw new Error(`Failed to access microphone: ${error.message}`)
    }
  }
}

/**
 * Check if microphone permission is already granted
 * @returns {Promise<boolean>} True if permission is granted
 */
export const checkMicrophonePermission = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    // Stop the stream immediately since we're just checking permission
    stream.getTracks().forEach(track => track.stop())
    return true
  } catch {
    return false
  }
}

/**
 * Start recording audio from microphone
 * @param {MediaStream} stream - Media stream from getUserMedia
 * @returns {MediaRecorder} MediaRecorder instance
 */
export const startRecording = (stream) => {
  const options = {
    mimeType: 'audio/webm;codecs=opus',
    audioBitsPerSecond: 128000
  }
  
  // Fallback to default if webm not supported
  let recorder
  try {
    recorder = new MediaRecorder(stream, options)
  } catch {
    recorder = new MediaRecorder(stream)
  }
  
  return recorder
}

/**
 * Stop recording and get audio blob
 * @param {MediaRecorder} recorder - MediaRecorder instance
 * @param {MediaStream} stream - Media stream to stop
 * @returns {Promise<Blob>} Recorded audio blob
 */
export const stopRecording = (recorder, stream) => {
  return new Promise((resolve, reject) => {
    const chunks = []
    
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data)
      }
    }
    
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' })
      // Stop all tracks in the stream
      stream.getTracks().forEach(track => track.stop())
      resolve(blob)
    }
    
    recorder.onerror = (error) => {
      stream.getTracks().forEach(track => track.stop())
      reject(error)
    }
    
    if (recorder.state === 'recording') {
      recorder.stop()
    } else {
      stream.getTracks().forEach(track => track.stop())
      reject(new Error('Recorder is not recording'))
    }
  })
}

