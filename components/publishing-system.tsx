"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Globe,
  Share2,
  Lock,
  Eye,
  Copy,
  ExternalLink,
  BarChart3,
  Code,
  Loader2,
  AlertCircle,
  Users,
  Calendar,
  Link,
} from "lucide-react"
import type { DesignElement } from "./utils"

export interface PublishedProject {
  id: string
  name: string
  description?: string
  url: string
  customDomain?: string
  isPublic: boolean
  isPasswordProtected: boolean
  password?: string
  allowComments: boolean
  allowDownloads: boolean
  seoTitle?: string
  seoDescription?: string
  seoImage?: string
  version: number
  publishedAt: Date
  updatedAt: Date
  views: number
  analytics: {
    totalViews: number
    uniqueVisitors: number
    averageTime: number
    bounceRate: number
    referrers: { source: string; count: number }[]
    countries: { country: string; count: number }[]
  }
  embedSettings: {
    allowEmbed: boolean
    embedWidth: number
    embedHeight: number
    showBranding: boolean
  }
}

export interface ShareLink {
  id: string
  projectId: string
  name: string
  url: string
  permissions: "view" | "comment" | "edit"
  expiresAt?: Date
  isActive: boolean
  accessCount: number
  createdAt: Date
}

interface PublishingSystemProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  elements: DesignElement[]
  projectName: string
  onPublish: (
    project: Omit<PublishedProject, "id" | "publishedAt" | "updatedAt" | "views" | "analytics">,
  ) => Promise<PublishedProject>
  onCreateShareLink: (link: Omit<ShareLink, "id" | "url" | "accessCount" | "createdAt">) => Promise<ShareLink>
}

export function PublishingSystem({
  open,
  onOpenChange,
  elements,
  projectName,
  onPublish,
  onCreateShareLink,
}: PublishingSystemProps) {
  const [activeTab, setActiveTab] = useState("publish")
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishedProject, setPublishedProject] = useState<PublishedProject | null>(null)
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([])

  // Publishing form state
  const [publishForm, setPublishForm] = useState({
    name: projectName,
    description: "",
    isPublic: true,
    isPasswordProtected: false,
    password: "",
    allowComments: true,
    allowDownloads: false,
    customDomain: "",
    seoTitle: "",
    seoDescription: "",
    seoImage: "",
    embedSettings: {
      allowEmbed: true,
      embedWidth: 800,
      embedHeight: 600,
      showBranding: true,
    },
  })

  // Share link form state
  const [shareLinkForm, setShareLinkForm] = useState({
    name: "",
    permissions: "view" as const,
    expiresAt: "",
    isActive: true,
  })

  const handlePublish = useCallback(async () => {
    setIsPublishing(true)
    try {
      const project = await onPublish({
        ...publishForm,
        version: 1,
      })
      setPublishedProject(project)
      setActiveTab("manage")
    } catch (error) {
      console.error("Publishing failed:", error)
    } finally {
      setIsPublishing(false)
    }
  }, [publishForm, onPublish])

  const handleCreateShareLink = useCallback(async () => {
    if (!publishedProject) return

    try {
      const shareLink = await onCreateShareLink({
        projectId: publishedProject.id,
        ...shareLinkForm,
        expiresAt: shareLinkForm.expiresAt ? new Date(shareLinkForm.expiresAt) : undefined,
      })
      setShareLinks((prev) => [...prev, shareLink])
      setShareLinkForm({
        name: "",
        permissions: "view",
        expiresAt: "",
        isActive: true,
      })
    } catch (error) {
      console.error("Failed to create share link:", error)
    }
  }, [publishedProject, shareLinkForm, onCreateShareLink])

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
  }, [])

  const generateEmbedCode = useCallback((project: PublishedProject) => {
    const { embedWidth, embedHeight, showBranding } = project.embedSettings
    return `<iframe 
  src="${project.url}${showBranding ? "" : "?hide-branding=true"}" 
  width="${embedWidth}" 
  height="${embedHeight}" 
  frameborder="0" 
  allowfullscreen>
</iframe>`
  }, [])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Publish & Share
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Publish your design to the web and share it with others
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-800">
            <TabsTrigger value="publish" className="data-[state=active]:bg-gray-700">
              <Globe className="h-4 w-4 mr-2" />
              Publish
            </TabsTrigger>
            <TabsTrigger value="share" className="data-[state=active]:bg-gray-700">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </TabsTrigger>
            <TabsTrigger value="embed" className="data-[state=active]:bg-gray-700">
              <Code className="h-4 w-4 mr-2" />
              Embed
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-gray-700">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <div className="max-h-[60vh] overflow-y-auto">
            <TabsContent value="publish" className="space-y-6 p-1">
              <div className="grid grid-cols-2 gap-6">
                {/* Basic Settings */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-lg">Project Details</CardTitle>
                    <CardDescription className="text-gray-400">
                      Basic information about your published project
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-sm text-gray-300">Project Name</Label>
                      <Input
                        value={publishForm.name}
                        onChange={(e) => setPublishForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="bg-gray-700 border-gray-600 text-white mt-1"
                        placeholder="My Awesome Design"
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-gray-300">Description</Label>
                      <Textarea
                        value={publishForm.description}
                        onChange={(e) => setPublishForm((prev) => ({ ...prev, description: e.target.value }))}
                        className="bg-gray-700 border-gray-600 text-white mt-1"
                        placeholder="Describe your design..."
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-gray-300">Custom Domain (Optional)</Label>
                      <Input
                        value={publishForm.customDomain}
                        onChange={(e) => setPublishForm((prev) => ({ ...prev, customDomain: e.target.value }))}
                        className="bg-gray-700 border-gray-600 text-white mt-1"
                        placeholder="mydesign.com"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Privacy & Access */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-lg">Privacy & Access</CardTitle>
                    <CardDescription className="text-gray-400">
                      Control who can access your published design
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm text-gray-300">Public Project</Label>
                        <p className="text-xs text-gray-400">Anyone can view this project</p>
                      </div>
                      <Switch
                        checked={publishForm.isPublic}
                        onCheckedChange={(checked) => setPublishForm((prev) => ({ ...prev, isPublic: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm text-gray-300">Password Protection</Label>
                        <p className="text-xs text-gray-400">Require password to view</p>
                      </div>
                      <Switch
                        checked={publishForm.isPasswordProtected}
                        onCheckedChange={(checked) =>
                          setPublishForm((prev) => ({ ...prev, isPasswordProtected: checked }))
                        }
                      />
                    </div>

                    {publishForm.isPasswordProtected && (
                      <div>
                        <Label className="text-sm text-gray-300">Password</Label>
                        <Input
                          type="password"
                          value={publishForm.password}
                          onChange={(e) => setPublishForm((prev) => ({ ...prev, password: e.target.value }))}
                          className="bg-gray-700 border-gray-600 text-white mt-1"
                          placeholder="Enter password"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm text-gray-300">Allow Comments</Label>
                        <p className="text-xs text-gray-400">Let viewers leave feedback</p>
                      </div>
                      <Switch
                        checked={publishForm.allowComments}
                        onCheckedChange={(checked) => setPublishForm((prev) => ({ ...prev, allowComments: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm text-gray-300">Allow Downloads</Label>
                        <p className="text-xs text-gray-400">Let viewers download assets</p>
                      </div>
                      <Switch
                        checked={publishForm.allowDownloads}
                        onCheckedChange={(checked) => setPublishForm((prev) => ({ ...prev, allowDownloads: checked }))}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* SEO Settings */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-lg">SEO & Social</CardTitle>
                  <CardDescription className="text-gray-400">
                    Optimize how your design appears in search results and social media
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-300">SEO Title</Label>
                    <Input
                      value={publishForm.seoTitle}
                      onChange={(e) => setPublishForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      className="bg-gray-700 border-gray-600 text-white mt-1"
                      placeholder="Amazing Design | My Portfolio"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-gray-300">SEO Description</Label>
                    <Input
                      value={publishForm.seoDescription}
                      onChange={(e) => setPublishForm((prev) => ({ ...prev, seoDescription: e.target.value }))}
                      className="bg-gray-700 border-gray-600 text-white mt-1"
                      placeholder="A beautiful design showcasing..."
                    />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm text-gray-300">Social Image URL</Label>
                    <Input
                      value={publishForm.seoImage}
                      onChange={(e) => setPublishForm((prev) => ({ ...prev, seoImage: e.target.value }))}
                      className="bg-gray-700 border-gray-600 text-white mt-1"
                      placeholder="https://example.com/preview.jpg"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Publish Button */}
              <div className="flex justify-end">
                <Button
                  onClick={handlePublish}
                  disabled={isPublishing || !publishForm.name.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Globe className="h-4 w-4 mr-2" />
                      Publish Project
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="share" className="space-y-6 p-1">
              {publishedProject ? (
                <>
                  {/* Main Share Link */}
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Link className="h-5 w-5" />
                        Public Link
                      </CardTitle>
                      <CardDescription className="text-gray-400">
                        Share this link to give others access to your published design
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <Input
                          value={publishedProject.url}
                          readOnly
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                        <Button
                          variant="outline"
                          onClick={() => copyToClipboard(publishedProject.url)}
                          className="border-gray-600"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => window.open(publishedProject.url, "_blank")}
                          className="border-gray-600"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {publishedProject.views} views
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Published {publishedProject.publishedAt.toLocaleDateString()}
                        </div>
                        {publishedProject.isPasswordProtected && (
                          <div className="flex items-center gap-1">
                            <Lock className="h-4 w-4" />
                            Password protected
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Create Share Link */}
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-lg">Create Share Link</CardTitle>
                      <CardDescription className="text-gray-400">
                        Generate custom links with specific permissions and expiration
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm text-gray-300">Link Name</Label>
                          <Input
                            value={shareLinkForm.name}
                            onChange={(e) => setShareLinkForm((prev) => ({ ...prev, name: e.target.value }))}
                            className="bg-gray-700 border-gray-600 text-white mt-1"
                            placeholder="Client Review Link"
                          />
                        </div>
                        <div>
                          <Label className="text-sm text-gray-300">Permissions</Label>
                          <Select
                            value={shareLinkForm.permissions}
                            onValueChange={(value) =>
                              setShareLinkForm((prev) => ({ ...prev, permissions: value as any }))
                            }
                          >
                            <SelectTrigger className="bg-gray-700 border-gray-600 text-white mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-600">
                              <SelectItem value="view">View Only</SelectItem>
                              <SelectItem value="comment">View & Comment</SelectItem>
                              <SelectItem value="edit">View & Edit</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm text-gray-300">Expires At (Optional)</Label>
                        <Input
                          type="datetime-local"
                          value={shareLinkForm.expiresAt}
                          onChange={(e) => setShareLinkForm((prev) => ({ ...prev, expiresAt: e.target.value }))}
                          className="bg-gray-700 border-gray-600 text-white mt-1"
                        />
                      </div>
                      <Button onClick={handleCreateShareLink} disabled={!shareLinkForm.name.trim()}>
                        <Share2 className="h-4 w-4 mr-2" />
                        Create Share Link
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Share Links List */}
                  {shareLinks.length > 0 && (
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-lg">Share Links</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {shareLinks.map((link) => (
                            <div key={link.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                              <div>
                                <div className="font-medium text-white">{link.name}</div>
                                <div className="flex items-center gap-4 text-sm text-gray-400">
                                  <Badge variant="secondary">{link.permissions}</Badge>
                                  <span>{link.accessCount} uses</span>
                                  {link.expiresAt && <span>Expires {link.expiresAt.toLocaleDateString()}</span>}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(link.url)}>
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => window.open(link.url, "_blank")}>
                                  <ExternalLink className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <Globe className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">Publish First</h3>
                  <p className="text-gray-400 mb-4">You need to publish your project before you can share it</p>
                  <Button onClick={() => setActiveTab("publish")}>
                    <Globe className="h-4 w-4 mr-2" />
                    Go to Publish
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="embed" className="space-y-6 p-1">
              {publishedProject ? (
                <>
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-lg">Embed Settings</CardTitle>
                      <CardDescription className="text-gray-400">
                        Configure how your design appears when embedded
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-gray-300">Allow Embedding</Label>
                          <p className="text-xs text-gray-400">Let others embed your design</p>
                        </div>
                        <Switch
                          checked={publishForm.embedSettings.allowEmbed}
                          onCheckedChange={(checked) =>
                            setPublishForm((prev) => ({
                              ...prev,
                              embedSettings: { ...prev.embedSettings, allowEmbed: checked },
                            }))
                          }
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm text-gray-300">Width</Label>
                          <Input
                            type="number"
                            value={publishForm.embedSettings.embedWidth}
                            onChange={(e) =>
                              setPublishForm((prev) => ({
                                ...prev,
                                embedSettings: { ...prev.embedSettings, embedWidth: Number.parseInt(e.target.value) },
                              }))
                            }
                            className="bg-gray-700 border-gray-600 text-white mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm text-gray-300">Height</Label>
                          <Input
                            type="number"
                            value={publishForm.embedSettings.embedHeight}
                            onChange={(e) =>
                              setPublishForm((prev) => ({
                                ...prev,
                                embedSettings: { ...prev.embedSettings, embedHeight: Number.parseInt(e.target.value) },
                              }))
                            }
                            className="bg-gray-700 border-gray-600 text-white mt-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-gray-300">Show Branding</Label>
                          <p className="text-xs text-gray-400">Display "Made with v0" badge</p>
                        </div>
                        <Switch
                          checked={publishForm.embedSettings.showBranding}
                          onCheckedChange={(checked) =>
                            setPublishForm((prev) => ({
                              ...prev,
                              embedSettings: { ...prev.embedSettings, showBranding: checked },
                            }))
                          }
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-lg">Embed Code</CardTitle>
                      <CardDescription className="text-gray-400">
                        Copy this code to embed your design in any website
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="relative">
                        <pre className="bg-gray-900 p-4 rounded-lg text-sm text-gray-300 overflow-x-auto">
                          <code>{generateEmbedCode(publishedProject)}</code>
                        </pre>
                        <Button
                          variant="outline"
                          size="sm"
                          className="absolute top-2 right-2 border-gray-600 bg-transparent"
                          onClick={() => copyToClipboard(generateEmbedCode(publishedProject))}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="text-center py-12">
                  <Code className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">Publish First</h3>
                  <p className="text-gray-400 mb-4">You need to publish your project before you can embed it</p>
                  <Button onClick={() => setActiveTab("publish")}>
                    <Globe className="h-4 w-4 mr-2" />
                    Go to Publish
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6 p-1">
              {publishedProject ? (
                <>
                  <div className="grid grid-cols-4 gap-4">
                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-400">Total Views</p>
                            <p className="text-2xl font-bold text-white">{publishedProject.analytics.totalViews}</p>
                          </div>
                          <Eye className="h-8 w-8 text-blue-400" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-400">Unique Visitors</p>
                            <p className="text-2xl font-bold text-white">{publishedProject.analytics.uniqueVisitors}</p>
                          </div>
                          <Users className="h-8 w-8 text-green-400" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-400">Avg. Time</p>
                            <p className="text-2xl font-bold text-white">{publishedProject.analytics.averageTime}s</p>
                          </div>
                          <BarChart3 className="h-8 w-8 text-purple-400" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-400">Bounce Rate</p>
                            <p className="text-2xl font-bold text-white">{publishedProject.analytics.bounceRate}%</p>
                          </div>
                          <AlertCircle className="h-8 w-8 text-orange-400" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-lg">Top Referrers</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {publishedProject.analytics.referrers.map((referrer, index) => (
                            <div key={index} className="flex items-center justify-between">
                              <span className="text-gray-300">{referrer.source}</span>
                              <Badge variant="secondary">{referrer.count}</Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-lg">Top Countries</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {publishedProject.analytics.countries.map((country, index) => (
                            <div key={index} className="flex items-center justify-between">
                              <span className="text-gray-300">{country.country}</span>
                              <Badge variant="secondary">{country.count}</Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No Analytics Yet</h3>
                  <p className="text-gray-400 mb-4">Publish your project to start tracking analytics</p>
                  <Button onClick={() => setActiveTab("publish")}>
                    <Globe className="h-4 w-4 mr-2" />
                    Go to Publish
                  </Button>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
