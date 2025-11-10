// Input Bar Component
// Input field for sending messages to agent with voice recording support

import { useState, useRef, useEffect } from 'react'
import { Send, Mic, MicOff, Loader2 } from 'lucide-react'
import { Button } from '@/common/Button'
import { startSpeechRecognition, stopSpeechRecognition, isSpeechRecognitionSupported } from '@/utils/speechToText'
import { toast } from '@/common/Toast'

export const InputBar = ({ onSend, disabled = false }) => {
  const [input, setInput] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isRequestingPermission, setIsRequestingPermission] = useState(false)
  const recognitionRef = useRef(null)
  const isRecordingRef = useRef(false)
  const timeoutRef = useRef(null)
  
  // Check if speech recognition is supported
  const speechSupported = isSpeechRecognitionSupported()
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        stopSpeechRecognition(recognitionRef.current)
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSend(input.trim())
      setInput('')
    }
  }
  
  const handleVoiceRecord = async () => {
    if (isRecordingRef.current) {
      // Stop recording
      if (recognitionRef.current) {
        stopSpeechRecognition(recognitionRef.current)
        recognitionRef.current = null
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      setIsRecording(false)
      isRecordingRef.current = false
      toast.info('Recording stopped')
      return
    }
    
    // Check if speech recognition is supported
    if (!speechSupported) {
      toast.error('Voice recording is not supported in this browser. Please use Chrome, Edge, or Safari.')
      return
    }
    
    try {
      setIsRequestingPermission(true)
      
      // Request microphone permission and start recognition
      const recognition = startSpeechRecognition(
        (transcript) => {
          // Success - add transcript to input
          setInput(prev => prev ? `${prev} ${transcript}` : transcript)
          // Don't stop recording automatically - let user continue or stop manually
          // Recognition will continue listening for more speech
        },
        (error) => {
          // Error handling
          setIsRecording(false)
          setIsRequestingPermission(false)
          isRecordingRef.current = false
          recognitionRef.current = null
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
            timeoutRef.current = null
          }
          toast.error(error.message || 'Failed to record voice')
        }
      )
      
      // Track interim results for better UX
      let interimText = ''
      recognition.onresult = (event) => {
        let finalTranscript = ''
        interimText = ''
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' '
          } else {
            interimText += transcript
          }
        }
        
        // Update input with final + interim results
        if (finalTranscript.trim()) {
          setInput(prev => {
            const base = prev || ''
            return base ? `${base} ${finalTranscript.trim()}` : finalTranscript.trim()
          })
          toast.success('Voice recorded successfully')
        } else if (interimText) {
          // Show interim results in input (will be replaced when final)
          setInput(prev => {
            const base = prev || ''
            return base ? `${base} ${interimText}` : interimText
          })
        }
      }
      
      // Set up end handler - restart recognition if still recording (continuous mode)
      recognition.onend = () => {
        if (isRecordingRef.current && recognitionRef.current) {
          // Restart recognition for continuous listening
          try {
            recognitionRef.current.start()
          } catch (error) {
            // Recognition already started or error occurred
            if (error.name !== 'InvalidStateError') {
              setIsRecording(false)
              isRecordingRef.current = false
              recognitionRef.current = null
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
                timeoutRef.current = null
              }
              toast.error('Recording stopped unexpectedly')
            }
          }
        }
      }
      
      recognitionRef.current = recognition
      setIsRecording(true)
      isRecordingRef.current = true
      setIsRequestingPermission(false)
      toast.info('Listening... Speak now')
      
      // Auto-stop after 30 seconds
      timeoutRef.current = setTimeout(() => {
        if (isRecordingRef.current && recognitionRef.current) {
          stopSpeechRecognition(recognitionRef.current)
          setIsRecording(false)
          isRecordingRef.current = false
          recognitionRef.current = null
          timeoutRef.current = null
          toast.info('Recording stopped automatically after 30 seconds')
        }
      }, 30000)
      
    } catch (error) {
      setIsRecording(false)
      setIsRequestingPermission(false)
      isRecordingRef.current = false
      toast.error(error.message || 'Failed to start voice recording')
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask the agent to create a campaign..."
        disabled={disabled || isRecording}
        className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-50 disabled:text-neutral-500"
      />
      
      {/* Voice Recording Button */}
      {speechSupported && (
        <Button
          type="button"
          variant={isRecording ? 'secondary' : 'secondary'}
          size="sm"
          onClick={handleVoiceRecord}
          disabled={disabled || isRequestingPermission}
          className={isRecording ? 'animate-pulse bg-error-red-500 hover:bg-error-red-600 text-white' : ''}
          title={isRecording ? 'Stop recording' : 'Start voice recording'}
        >
          {isRequestingPermission ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isRecording ? (
            <MicOff className="w-4 h-4" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </Button>
      )}
      
      {/* Send Button */}
      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={disabled || !input.trim() || isRecording}
      >
        <Send className="w-4 h-4" />
      </Button>
    </form>
  )
}

