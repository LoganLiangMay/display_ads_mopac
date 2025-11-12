// Creative Display Wrapper Component
// AI-Powered RDA Publisher integrated into the unified dashboard

import React, { useState, useRef } from 'react'
import { Upload, Sparkles, RefreshCw, Image as ImageIcon, AlertCircle, CheckCircle, Eye } from 'lucide-react'

export const CreativeDisplayWrapper = () => {
  // Form state
  const [formData, setFormData] = useState({
    imagePrompt: '',
    businessName: '',
    longHeadline: '',
    headlines: '',
    descriptions: '',
    finalUrl: 'https://example.com',
    callToAction: 'Learn More'
  })

  // UI state
  const [referenceImage, setReferenceImage] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImages, setGeneratedImages] = useState(null)
  const [alert, setAlert] = useState(null)
  const [charCounts, setCharCounts] = useState({
    businessName: 0,
    longHeadline: 0,
    headlines: 0,
    descriptions: 0
  })

  const fileInputRef = useRef(null)

  // Character limits
  const limits = {
    businessName: 25,
    longHeadline: 90,
    headlineMax: 30,
    descriptionMax: 90
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Update character counts
    if (field === 'businessName' || field === 'longHeadline') {
      setCharCounts(prev => ({ ...prev, [field]: value.length }))
    } else if (field === 'headlines') {
      const lines = value.split('\n').filter(l => l.trim())
      setCharCounts(prev => ({ ...prev, headlines: lines.length }))
    } else if (field === 'descriptions') {
      const lines = value.split('\n').filter(l => l.trim())
      setCharCounts(prev => ({ ...prev, descriptions: lines.length }))
    }
  }

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setReferenceImage({
          file: file,
          preview: e.target.result,
          name: file.name
        })
      }
      reader.readAsDataURL(file)
    }
  }

  const removeReferenceImage = () => {
    setReferenceImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const showAlert = (message, type = 'info') => {
    setAlert({ message, type })
    setTimeout(() => setAlert(null), 5000)
  }

  const validateForm = () => {
    if (!formData.imagePrompt.trim()) {
      showAlert('Please enter an image prompt', 'error')
      return false
    }
    if (!formData.businessName.trim()) {
      showAlert('Please enter a business name', 'error')
      return false
    }
    if (!formData.longHeadline.trim()) {
      showAlert('Please enter a long headline', 'error')
      return false
    }
    if (!formData.headlines.trim()) {
      showAlert('Please enter at least one headline', 'error')
      return false
    }
    if (!formData.descriptions.trim()) {
      showAlert('Please enter at least one description', 'error')
      return false
    }

    // Validate character limits
    if (formData.businessName.length > limits.businessName) {
      showAlert(`Business name exceeds ${limits.businessName} characters`, 'error')
      return false
    }
    if (formData.longHeadline.length > limits.longHeadline) {
      showAlert(`Long headline exceeds ${limits.longHeadline} characters`, 'error')
      return false
    }

    const headlines = formData.headlines.split('\n').filter(h => h.trim())
    const invalidHeadlines = headlines.filter(h => h.length > limits.headlineMax)
    if (invalidHeadlines.length > 0) {
      showAlert(`${invalidHeadlines.length} headlines exceed ${limits.headlineMax} characters`, 'error')
      return false
    }

    const descriptions = formData.descriptions.split('\n').filter(d => d.trim())
    const invalidDescriptions = descriptions.filter(d => d.length > limits.descriptionMax)
    if (invalidDescriptions.length > 0) {
      showAlert(`${invalidDescriptions.length} descriptions exceed ${limits.descriptionMax} characters`, 'error')
      return false
    }

    return true
  }

  const handleGenerate = async () => {
    if (!validateForm()) return

    setIsGenerating(true)
    showAlert('Generating AI images based on your prompt...', 'info')

    try {
      // Simulate API call - in real implementation, this would call the creative-refresh API
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Mock generated images
      const mockImages = {
        landscape: {
          data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          mimeType: 'image/png'
        },
        square: {
          data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          mimeType: 'image/png'
        }
      }

      setGeneratedImages(mockImages)
      showAlert('Images generated successfully!', 'success')
    } catch (error) {
      showAlert('Error generating images: ' + error.message, 'error')
    } finally {
      setIsGenerating(false)
    }
  }

  const getCharCountClass = (count, max) => {
    if (count > max) return 'text-red-500'
    if (count > max * 0.8) return 'text-yellow-500'
    return 'text-gray-500'
  }

  return (
    <div className="creative-display-wrapper h-full">
      <div className="h-full bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Sparkles className="h-6 w-6 mr-2 text-purple-600" />
            AI-Powered Display Ad Generator
          </h1>
          <p className="mt-2 text-gray-600">
            Generate images with AI and create responsive display ads for Google Ads
          </p>
        </div>

        {/* Alert */}
        {alert && (
          <div className={`mx-6 mt-4 p-4 rounded-lg border ${
            alert.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' :
            alert.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' :
            'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            <div className="flex items-center">
              {alert.type === 'error' ? <AlertCircle className="h-4 w-4 mr-2" /> :
               alert.type === 'success' ? <CheckCircle className="h-4 w-4 mr-2" /> :
               <RefreshCw className="h-4 w-4 mr-2" />}
              {alert.message}
            </div>
          </div>
        )}

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT COLUMN: Form Inputs */}
            <div className="space-y-8">
              {/* Step 1: Image Prompt */}
              <div className="form-section">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  📝 Step 1: Describe Your Image
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image Prompt
                    </label>
                    <textarea
                      value={formData.imagePrompt}
                      onChange={(e) => handleInputChange('imagePrompt', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the image you want to generate... (e.g., 'Modern minimalist headphones on clean white background with soft shadows')"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Describe the visual style and composition you want. We'll enhance this with your ad details below.
                    </p>
                  </div>

                  {/* Reference Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reference Image (Optional)
                    </label>
                    {!referenceImage ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors"
                      >
                        <Upload className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600">Upload reference image (optional)</p>
                        <p className="text-sm text-gray-400">Help AI understand your desired style</p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      <div className="border border-gray-300 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">{referenceImage.name}</span>
                          <button
                            onClick={removeReferenceImage}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                        <img
                          src={referenceImage.preview}
                          alt="Reference"
                          className="w-full h-32 object-cover rounded-md"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Ad Text & Details */}
              <div className="form-section">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  ✍️ Step 2: Ad Text & Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name
                      <span className={`float-right text-xs ${getCharCountClass(charCounts.businessName, limits.businessName)}`}>
                        {charCounts.businessName}/{limits.businessName}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.businessName}
                      onChange={(e) => handleInputChange('businessName', e.target.value)}
                      maxLength={limits.businessName}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Your Company Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Long Headline
                      <span className={`float-right text-xs ${getCharCountClass(charCounts.longHeadline, limits.longHeadline)}`}>
                        {charCounts.longHeadline}/{limits.longHeadline}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.longHeadline}
                      onChange={(e) => handleInputChange('longHeadline', e.target.value)}
                      maxLength={limits.longHeadline}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Your compelling long headline here"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Headlines (one per line, max 5)
                      <span className="float-right text-xs text-gray-500">
                        {charCounts.headlines} lines
                      </span>
                    </label>
                    <textarea
                      value={formData.headlines}
                      onChange={(e) => handleInputChange('headlines', e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Headline 1\nHeadline 2\nHeadline 3`}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Each headline: maximum 30 characters. At least 1 required, up to 5 recommended.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descriptions (one per line, max 5)
                      <span className="float-right text-xs text-gray-500">
                        {charCounts.descriptions} lines
                      </span>
                    </label>
                    <textarea
                      value={formData.descriptions}
                      onChange={(e) => handleInputChange('descriptions', e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Description 1\nDescription 2\nDescription 3`}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Each description: maximum 90 characters. At least 1 required, up to 5 recommended.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Final URL
                    </label>
                    <input
                      type="url"
                      value={formData.finalUrl}
                      onChange={(e) => handleInputChange('finalUrl', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://www.example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Call to Action (Optional)
                    </label>
                    <select
                      value={formData.callToAction}
                      onChange={(e) => handleInputChange('callToAction', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Learn More">Learn More</option>
                      <option value="Apply Now">Apply Now</option>
                      <option value="Book Now">Book Now</option>
                      <option value="Contact Us">Contact Us</option>
                      <option value="Download">Download</option>
                      <option value="Get Quote">Get Quote</option>
                      <option value="Shop Now">Shop Now</option>
                      <option value="Sign Up">Sign Up</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 3: Generate AI Images */}
              <div className="form-section p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  🎨 Step 3: Generate AI Images
                </h2>
                <p className="text-gray-600 mb-4">
                  Click below to generate images based on your image prompt and ad details.
                  The AI will create contextually relevant images that match your brand and message.
                </p>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className={`w-full py-4 px-6 rounded-lg font-medium text-lg transition-colors ${
                    isGenerating
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {isGenerating ? (
                    <span className="flex items-center justify-center">
                      <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                      Generating...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <Sparkles className="h-5 w-5 mr-2" />
                      Generate Images with AI
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Preview */}
            <div className="sticky top-6 h-fit">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Eye className="h-5 w-5 mr-2" />
                  Generated Images
                </h3>

                {!generatedImages ? (
                  <div className="text-center py-12">
                    <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No images generated yet</p>
                    <p className="text-gray-400 text-sm mt-2">
                      Fill out the form and click "Generate Images with AI" to see your ads
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Landscape (1200x628)</h4>
                      <div className="border border-gray-200 rounded-lg p-2">
                        <div className="w-full h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded flex items-center justify-center">
                          <span className="text-white font-medium">Generated Landscape Ad</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Square (800x800)</h4>
                      <div className="border border-gray-200 rounded-lg p-2">
                        <div className="w-full h-32 bg-gradient-to-r from-green-500 to-blue-600 rounded flex items-center justify-center">
                          <span className="text-white font-medium">Generated Square Ad</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <button className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                        Download All Images
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Integration Note */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Integration:</strong> This interface replicates the creative-refresh localhost-dev UI,
                  allowing users to generate AI-powered display ads directly within the unified dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}