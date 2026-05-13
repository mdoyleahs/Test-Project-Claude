/**
 * Image Selector Dialog
 * Allows users to upload a new image or select from existing image library
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useToast } from '@/shared/hooks/use-toast';
import { ImageLibrary } from '@/shared/types/media';
import { getAuthHeaders, getAuthHeadersForUpload, apiUrl } from '@/shared/utils/apiConfig';
import { Upload, Check, Loader2, Search, Image as ImageIcon } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (imageId: string) => void;
  title?: string;
  description?: string;
}

export default function ImageSelectorDialog({
  open,
  onOpenChange,
  onSelect,
  title = 'Select Image',
  description = 'Upload a new image or select from existing assets',
}: Props) {
  const [images, setImages] = useState<ImageLibrary[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  // Upload form state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAltText, setUploadAltText] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadImages();
    }
  }, [open]);

  const loadImages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${apiUrl}/api/media/images/?is_active=true`, {
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to load images');
      }

      const data = await response.json();
      setImages(data);
    } catch (error) {
      console.error('Error loading images:', error);
      toast({
        title: 'Error',
        description: 'Failed to load images',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFile(file);
      // Auto-fill title from filename
      const filename = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      setUploadTitle(filename);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle) {
      toast({
        title: 'Validation Error',
        description: 'Please select a file and provide a title',
        variant: 'destructive',
      });
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('title', uploadTitle);
      if (uploadAltText) {
        formData.append('alt_text', uploadAltText);
      }
      formData.append('category', 'general');
      formData.append('is_active', 'true');

      const response = await fetch(`${apiUrl}/api/media/images/upload/`, {
        method: 'POST',
        headers: await getAuthHeadersForUpload(),
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const uploadedImage = await response.json();

      toast({
        title: 'Success',
        description: 'Image uploaded successfully',
      });

      // Select the newly uploaded image
      onSelect(uploadedImage.id);
      onOpenChange(false);

      // Reset form
      setUploadFile(null);
      setUploadTitle('');
      setUploadAltText('');
      setPreviewUrl(null);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: 'Error',
        description: 'Failed to upload image',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSelectExisting = () => {
    if (selectedImageId) {
      onSelect(selectedImageId);
      onOpenChange(false);
    }
  };

  const filteredImages = images.filter((img) =>
    img.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="library" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="library">Select from Library</TabsTrigger>
            <TabsTrigger value="upload">Upload New</TabsTrigger>
          </TabsList>

          {/* Library Tab */}
          <TabsContent value="library" className="flex-1 overflow-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredImages.length === 0 ? (
              <div className="text-center py-12">
                <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No images found matching your search' : 'No images available'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {filteredImages.map((image) => (
                  <div
                    key={image.id}
                    className={`relative border-2 rounded-lg overflow-hidden cursor-pointer transition-all ${
                      selectedImageId === image.id
                        ? 'border-primary ring-2 ring-primary'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedImageId(image.id)}
                  >
                    <div className="aspect-square bg-gray-100 flex items-center justify-center p-4">
                      <img
                        src={image.blob_url}
                        alt={image.alt_text || image.title}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="p-2 bg-white">
                      <p className="text-sm font-medium truncate">{image.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {image.file_size_mb.toFixed(2)} MB
                      </p>
                    </div>
                    {selectedImageId === image.id && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSelectExisting} disabled={!selectedImageId}>
                Select Image
              </Button>
            </DialogFooter>
          </TabsContent>

          {/* Upload Tab */}
          <TabsContent value="upload" className="flex-1 overflow-auto space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Image File *</Label>
                <Input
                  id="file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
              </div>

              {previewUrl && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <p className="text-sm font-medium mb-2">Preview:</p>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 mx-auto object-contain"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g., Company Logo"
                  disabled={uploading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="alt_text">Alt Text (for accessibility)</Label>
                <Input
                  id="alt_text"
                  value={uploadAltText}
                  onChange={(e) => setUploadAltText(e.target.value)}
                  placeholder="e.g., Company logo with blue background"
                  disabled={uploading}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
                Cancel
              </Button>
              <Button onClick={handleUpload} disabled={uploading || !uploadFile || !uploadTitle}>
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload & Select
                  </>
                )}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
