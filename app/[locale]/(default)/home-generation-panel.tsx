"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, Upload, X } from "lucide-react";
import { toast } from "sonner";

type Props = {
  locale: string;
};

type ImageModel = {
  id: string;
  name: string;
  supportsTextToImage: boolean;
  supportsImageToImage: boolean;
};

const MODELS: ImageModel[] = [
  {
    id: "doubao-seedream-4-5-251128",
    name: "Seedream 4.5",
    supportsTextToImage: true,
    supportsImageToImage: true,
  },
];

const ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"];

export function HomeGenerationPanel({ locale }: Props) {
  const searchParams = useSearchParams();
  const textToImageModels = useMemo(
    () => MODELS.filter((m) => m.supportsTextToImage),
    []
  );
  const imageToImageModels = useMemo(
    () => MODELS.filter((m) => m.supportsImageToImage),
    []
  );

  const [activeTab, setActiveTab] = useState("text-to-image");
  const [model, setModel] = useState(textToImageModels[0]?.id ?? "");
  const [i2iModel, setI2iModel] = useState(imageToImageModels[0]?.id ?? "");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [i2iAspectRatio, setI2iAspectRatio] = useState("1:1");
  const [prompt, setPrompt] = useState("");
  const [i2iPrompt, setI2iPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingI2I, setIsGeneratingI2I] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState<string | null>(null);

  const tabParam = searchParams.get("tab");

  useEffect(() => {
    if (tabParam === "image-to-image" || tabParam === "i2i") {
      setActiveTab((prev) => (prev === "image-to-image" ? prev : "image-to-image"));
      return;
    }
    if (tabParam === "text-to-image" || tabParam === "t2i") {
      setActiveTab((prev) => (prev === "text-to-image" ? prev : "text-to-image"));
    }
  }, [tabParam]);

  useEffect(() => {
    return () => {
      if (referenceImagePreview) {
        URL.revokeObjectURL(referenceImagePreview);
      }
    };
  }, [referenceImagePreview]);

  const handleImageUpload = (file?: File) => {
    if (!file) return;
    if (referenceImagePreview) {
      URL.revokeObjectURL(referenceImagePreview);
    }
    setReferenceImage(file);
    setReferenceImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (referenceImagePreview) {
      URL.revokeObjectURL(referenceImagePreview);
    }
    setReferenceImage(null);
    setReferenceImagePreview(null);
  };

  const handleTextToImageGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    if (!model) {
      toast.error("No available text-to-image model");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/ai/text-to-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          language: locale,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          model,
          aspectRatio,
        }),
      });

      const result = await response.json();
      if (result.code === 1000 && result.data?.images?.length > 0) {
        setGeneratedImage(result.data.images[0]);
        toast.success("Generation success");
      } else {
        toast.error(result.message || "Generation failed");
      }
    } catch (error) {
      console.error("[Home TextToImage] generation error", error);
      toast.error("Generation error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageToImageGenerate = async () => {
    if (!referenceImage) {
      toast.error("Please upload a reference image");
      return;
    }
    if (!i2iPrompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    if (!i2iModel) {
      toast.error("No available image-to-image model");
      return;
    }

    setIsGeneratingI2I(true);
    try {
      const formData = new FormData();
      formData.append("image", referenceImage);
      formData.append("prompt", i2iPrompt.trim());
      formData.append("model", i2iModel);
      formData.append("aspectRatio", i2iAspectRatio);

      const response = await fetch("/api/ai/image-to-image", {
        method: "POST",
        headers: {
          language: locale,
        },
        body: formData,
      });

      const result = await response.json();
      if (result.code === 1000 && result.data?.images?.length > 0) {
        setGeneratedImage(result.data.images[0]);
        toast.success("Generation success");
      } else {
        toast.error(result.message || "Generation failed");
      }
    } catch (error) {
      console.error("[Home ImageToImage] generation error", error);
      toast.error("Generation error");
    } finally {
      setIsGeneratingI2I(false);
    }
  };

  return (
    <section id="home-generator" className="container mx-auto px-4 pb-12">
      <div className="max-w-7xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-8 bg-card p-1 border border-border">
            <TabsTrigger
              value="text-to-image"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white px-6 py-2.5 rounded-md transition-all"
            >
              Text to Image
            </TabsTrigger>
            <TabsTrigger
              value="image-to-image"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white px-6 py-2.5 rounded-md transition-all"
            >
              Image to Image
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text-to-image">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6 bg-card p-6 rounded-xl border border-border">
                <div>
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Prompt</h3>
                  <p className="text-muted-foreground mb-4">
                    You can input image prompt in any language.
                  </p>
                  <div className="relative">
                    <Textarea
                      placeholder="Enter your idea here in natural language"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      maxLength={2048}
                      className="min-h-[140px] resize-none border-border"
                    />
                    <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                      {prompt.length}/2048
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Select value={model} onValueChange={setModel} disabled={textToImageModels.length === 0}>
                    <SelectTrigger className="border-border flex-1 min-w-[200px]">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      {textToImageModels.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={aspectRatio} onValueChange={setAspectRatio}>
                    <SelectTrigger className="border-border w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASPECT_RATIOS.map((ratio) => (
                        <SelectItem key={ratio} value={ratio}>
                          {ratio}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleTextToImageGenerate}
                  disabled={!prompt.trim() || isGenerating || !model}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  size="lg"
                >
                  {isGenerating ? "Generating..." : "Generate Image"}
                </Button>
              </div>

              <div className="bg-card rounded-xl border border-dashed border-border min-h-[520px] flex items-center justify-center p-4">
                {generatedImage ? (
                  <img src={generatedImage} alt="Generated image" className="max-h-[500px] w-auto rounded-lg object-contain" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-2xl text-foreground">Generated image will show here</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="image-to-image">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6 bg-card p-6 rounded-xl border border-border">
                <div>
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Reference Image</h3>
                  <p className="text-muted-foreground mb-4">Upload an image to use as a reference for generation.</p>

                  {referenceImagePreview ? (
                    <div className="relative border border-border rounded-lg overflow-hidden">
                      <img src={referenceImagePreview} alt="Reference image" className="w-full h-56 object-cover" />
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="block cursor-pointer border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-purple-500 transition-colors">
                      <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-muted-foreground">Click to upload or drag and drop</p>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>

                <div>
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Prompt</h3>
                  <p className="text-muted-foreground mb-4">Describe how you want to transform the image.</p>
                  <div className="relative">
                    <Textarea
                      placeholder="Describe how you want to transform the image..."
                      value={i2iPrompt}
                      onChange={(e) => setI2iPrompt(e.target.value)}
                      maxLength={2048}
                      className="min-h-[140px] resize-none border-border"
                    />
                    <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                      {i2iPrompt.length}/2048
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Select value={i2iModel} onValueChange={setI2iModel} disabled={imageToImageModels.length === 0}>
                    <SelectTrigger className="border-border flex-1 min-w-[200px]">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      {imageToImageModels.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={i2iAspectRatio} onValueChange={setI2iAspectRatio}>
                    <SelectTrigger className="border-border w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASPECT_RATIOS.map((ratio) => (
                        <SelectItem key={ratio} value={ratio}>
                          {ratio}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleImageToImageGenerate}
                  disabled={!referenceImage || !i2iPrompt.trim() || isGeneratingI2I || !i2iModel}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  size="lg"
                >
                  {isGeneratingI2I ? "Generating..." : "Generate Image"}
                </Button>
              </div>

              <div className="bg-card rounded-xl border border-dashed border-border min-h-[520px] flex items-center justify-center p-4">
                {generatedImage ? (
                  <img src={generatedImage} alt="Generated image" className="max-h-[500px] w-auto rounded-lg object-contain" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-2xl text-foreground">Generated image will show here</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
