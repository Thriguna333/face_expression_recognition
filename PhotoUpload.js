import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = ${BACKEND_URL}/api;

const EMOTION_COLORS = {
  happy: "bg-gradient-to-r from-yellow-400 to-orange-400",
  sad: "bg-gradient-to-r from-blue-400 to-blue-600",
  angry: "bg-gradient-to-r from-red-400 to-red-600",
  surprise: "bg-gradient-to-r from-orange-400 to-pink-400",
  fear: "bg-gradient-to-r from-purple-400 to-purple-600",
  disgust: "bg-gradient-to-r from-green-400 to-green-600",
  neutral: "bg-gradient-to-r from-gray-400 to-gray-600"
};

const EMOTION_EMOJIS = {
  happy: "😊",
  sad: "😢",
  angry: "😠",
  surprise: "😲",
  fear: "😨",
  disgust: "🤢",
  neutral: "😐"
};

const PhotoUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedModel, setSelectedModel] = useState("fer");

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select a valid image file");
        return;
      }
      
      setSelectedFile(file);
      setResult(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await axios.post(
        ${API}/predict-emotion?model=${selectedModel},
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setResult(response.data);
      toast.success(Emotion detected: ${response.data.emotion});
    } catch (error) {
      console.error('Error analyzing image:', error);
      const errorMsg = error.response?.data?.detail || "Failed to analyze image";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Upload Section */}
      <Card className="glass-card border-white/20" data-testid="upload-card">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Upload Photo</CardTitle>
          <CardDescription className="text-white/80">
            Upload an image to detect facial expressions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">Processing Model</label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="glass-card border-white/20 text-white" data-testid="model-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fer" data-testid="model-fer">FER + MTCNN (Recommended)</SelectItem>
                <SelectItem value="deepface" data-testid="model-deepface">DeepFace (Multi-backend)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* File Upload */}
          <div className="space-y-4">
            {!preview ? (
              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-white/30 border-dashed rounded-2xl cursor-pointer glass-card hover:border-white/50 transition-colors" data-testid="file-upload-area">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-12 h-12 mb-4 text-white/70" />
                  <p className="mb-2 text-sm text-white/80">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-white/60">PNG, JPG, JPEG (MAX. 10MB)</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                  data-testid="file-input"
                />
              </label>
            ) : (
              <div className="relative rounded-2xl overflow-hidden">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-64 object-cover"
                  data-testid="preview-image"
                />
                <button
                  onClick={handleClearImage}
                  className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors"
                  data-testid="clear-image-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={!selectedFile || loading}
            className="w-full py-6 text-lg font-semibold bg-white/20 hover:bg-white/30 text-white rounded-xl btn-hover-scale"
            data-testid="analyze-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>Analyze Emotion</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card className="glass-card border-white/20" data-testid="results-card">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Detection Results</CardTitle>
          <CardDescription className="text-white/80">
            Emotion classification results
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!result && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-white/60">
              <AlertCircle className="w-16 h-16 mb-4" />
              <p>Upload and analyze an image to see results</p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="w-16 h-16 text-white animate-spin mb-4" />
              <p className="text-white/80">Analyzing facial expression...</p>
            </div>
          )}

          {result && (
            <div className="space-y-6 fade-in" data-testid="results-content">
              {/* Dominant Emotion */}
              <div className="text-center p-6 glass-card rounded-2xl">
                <div className="text-6xl mb-4">{EMOTION_EMOJIS[result.emotion]}</div>
                <h3 className="text-3xl font-bold text-white capitalize mb-2">{result.emotion}</h3>
                <p className="text-white/80">Confidence: {(result.confidence * 100).toFixed(1)}%</p>
                <div className="mt-4">
                  <div className={inline-block px-4 py-2 rounded-full text-white font-medium ${EMOTION_COLORS[result.emotion]}}>
                    Primary Emotion
                  </div>
                </div>
              </div>

              {/* All Predictions */}
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-white mb-4">All Emotions</h4>
                {Object.entries(result.all_predictions)
                  .sort(([, a], [, b]) => b - a)
                  .map(([emotion, confidence]) => (
                    <div key={emotion} className="space-y-2" data-testid={emotion-${emotion}}>
                      <div className="flex justify-between text-sm text-white">
                        <span className="capitalize flex items-center gap-2">
                          <span>{EMOTION_EMOJIS[emotion]}</span>
                          {emotion}
                        </span>
                        <span className="font-medium">{(confidence * 100).toFixed(1)}%</span>
                      </div>
                      <Progress 
                        value={confidence * 100} 
                        className="h-2 bg-white/20"
                      />
                    </div>
                  ))}
              </div>

              {/* Model Info */}
              <div className="glass-card p-4 rounded-xl text-center">
                <p className="text-sm text-white/80">
                  Model: <span className="font-semibold text-white">{result.model_used}</span>
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PhotoUpload;