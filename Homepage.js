import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, Info, Zap, Brain, Globe } from "lucide-react";
import PhotoUpload from "../components/PhotoUpload";
import LiveDetection from "../components/LiveDetection";
import InfoSection from "../components/InfoSection";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("upload");

  return (
    <div className="min-h-screen gradient-bg py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 fade-in">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
            Facial Expression Recognition
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto">
            Advanced AI-powered emotion detection with 7 emotion classifications
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <div className="flex items-center gap-2 glass-card px-4 py-2 rounded-full text-white">
              <Brain className="w-5 h-5" />
              <span className="text-sm font-medium">Deep Learning</span>
            </div>
            <div className="flex items-center gap-2 glass-card px-4 py-2 rounded-full text-white">
              <Zap className="w-5 h-5" />
              <span className="text-sm font-medium">Real-time Detection</span>
            </div>
            <div className="flex items-center gap-2 glass-card px-4 py-2 rounded-full text-white">
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium">7 Emotions</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="mb-12">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex justify-center mb-8">
              <TabsList className="glass-card p-2 rounded-2xl">
                <TabsTrigger 
                  value="upload" 
                  className="flex items-center gap-2 data-[state=active]:bg-white/20 rounded-xl px-6 py-3 text-white font-medium"
                  data-testid="upload-tab"
                >
                  <Upload className="w-5 h-5" />
                  Photo Upload
                </TabsTrigger>
                <TabsTrigger 
                  value="live" 
                  className="flex items-center gap-2 data-[state=active]:bg-white/20 rounded-xl px-6 py-3 text-white font-medium"
                  data-testid="live-tab"
                >
                  <Camera className="w-5 h-5" />
                  Live Detection
                </TabsTrigger>
                <TabsTrigger 
                  value="info" 
                  className="flex items-center gap-2 data-[state=active]:bg-white/20 rounded-xl px-6 py-3 text-white font-medium"
                  data-testid="info-tab"
                >
                  <Info className="w-5 h-5" />
                  Information
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="upload" className="mt-0 fade-in">
              <PhotoUpload />
            </TabsContent>

            <TabsContent value="live" className="mt-0 fade-in">
              <LiveDetection />
            </TabsContent>

            <TabsContent value="info" className="mt-0 fade-in">
              <InfoSection />
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="text-center text-white/80 text-sm">
          <p>Powered by TensorFlow, DeepFace, and FER | Accurate emotion detection with multiple AI models</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;