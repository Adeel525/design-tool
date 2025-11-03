"use client"

import type React from "react"
import { useState, useCallback, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { MessageCircle, Users, Send, Check, Reply, Heart } from "lucide-react"
import type { DesignElement } from "./utils"

export interface CollaboratorUser {
  id: string
  name: string
  email: string
  avatar?: string
  color: string
  isOnline: boolean
  lastSeen: Date
  cursor?: { x: number; y: number }
  selection?: string[]
}

export interface Comment {
  id: string
  userId: string
  content: string
  x: number
  y: number
  elementId?: string
  createdAt: Date
  updatedAt: Date
  resolved: boolean
  replies: CommentReply[]
  reactions: CommentReaction[]
}

export interface CommentReply {
  id: string
  userId: string
  content: string
  createdAt: Date
}

export interface CommentReaction {
  id: string
  userId: string
  emoji: string
}

export interface CollaborationEvent {
  id: string
  type: "element_update" | "element_create" | "element_delete" | "selection_change" | "cursor_move"
  userId: string
  timestamp: Date
  data: any
}

const MOCK_USERS: CollaboratorUser[] = [
  {
    id: "user-1",
    name: "Alice Johnson",
    email: "alice@example.com",
    avatar: "/woman-designer.png",
    color: "#3B82F6",
    isOnline: true,
    lastSeen: new Date(),
    cursor: { x: 150, y: 200 },
    selection: [],
  },
  {
    id: "user-2",
    name: "Bob Smith",
    email: "bob@example.com",
    avatar: "/man-developer.png",
    color: "#10B981",
    isOnline: true,
    lastSeen: new Date(),
    cursor: { x: 300, y: 150 },
    selection: [],
  },
  {
    id: "user-3",
    name: "Carol Davis",
    email: "carol@example.com",
    color: "#F59E0B",
    isOnline: false,
    lastSeen: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    selection: [],
  },
]

interface WebSocketMessage {
  type:
    | "cursor_move"
    | "element_update"
    | "selection_change"
    | "user_join"
    | "user_leave"
    | "comment_add"
    | "comment_update"
  userId: string
  data: any
  timestamp: number
}

interface CollaborationSystemProps {
  elements: DesignElement[]
  selectedElementIds: string[]
  onElementUpdate: (id: string, updates: Partial<DesignElement>) => void
  onSelectionChange: (ids: string[]) => void
}

export function CollaborationSystem({
  elements,
  selectedElementIds,
  onElementUpdate,
  onSelectionChange,
}: CollaborationSystemProps) {
  const [users, setUsers] = useState<CollaboratorUser[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [showComments, setShowComments] = useState(false)
  const [isAddingComment, setIsAddingComment] = useState(false)
  const [commentPosition, setCommentPosition] = useState<{ x: number; y: number } | null>(null)
  const [newCommentContent, setNewCommentContent] = useState("")
  const [isConnected, setIsConnected] = useState(false)

  const wsRef = useRef<any>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>()
  const cursorTimeoutRef = useRef<NodeJS.Timeout>()

  const [currentUser] = useState<CollaboratorUser>({
    id: `user-${Math.random().toString(36).substr(2, 9)}`,
    name: "You",
    email: "you@example.com",
    color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
    isOnline: true,
    lastSeen: new Date(),
    selection: selectedElementIds,
  })

  const handleWebSocketMessage = useCallback(
    (message: WebSocketMessage) => {
      switch (message.type) {
        case "user_join":
          setUsers((prev) => {
            const existing = prev.find((u) => u.id === message.userId)
            if (existing) {
              return prev.map((u) => (u.id === message.userId ? { ...u, ...message.data, isOnline: true } : u))
            }
            return [...prev, { ...message.data, isOnline: true }]
          })
          break

        case "user_leave":
          setUsers((prev) => prev.map((u) => (u.id === message.userId ? { ...u, isOnline: false } : u)))
          break

        case "cursor_move":
          setUsers((prev) => prev.map((u) => (u.id === message.userId ? { ...u, cursor: message.data.cursor } : u)))
          break

        case "selection_change":
          setUsers((prev) =>
            prev.map((u) => (u.id === message.userId ? { ...u, selection: message.data.selection } : u)),
          )
          break

        case "element_update":
          onElementUpdate(message.data.elementId, message.data.updates)
          break

        case "comment_add":
          setComments((prev) => [...prev, message.data])
          break

        case "comment_update":
          setComments((prev) => prev.map((c) => (c.id === message.data.id ? { ...c, ...message.data } : c)))
          break
      }
    },
    [onElementUpdate],
  )

  const connectWebSocket = useCallback(() => {
    try {
      // Simulate WebSocket connection without external dependencies
      console.log("[v0] Mock WebSocket connected")
      setIsConnected(true)
      setUsers(MOCK_USERS)

      // Simulate receiving user join message
      setTimeout(() => {
        const joinMessage: WebSocketMessage = {
          type: "user_join",
          userId: currentUser.id,
          data: currentUser,
          timestamp: Date.now(),
        }
        handleWebSocketMessage(joinMessage)
      }, 100)

      // Simulate periodic cursor movements from other users
      const simulateCursorMovements = () => {
        MOCK_USERS.forEach((user, index) => {
          if (user.isOnline) {
            const message: WebSocketMessage = {
              type: "cursor_move",
              userId: user.id,
              data: {
                cursor: {
                  x: 150 + Math.sin(Date.now() / 1000 + index) * 100,
                  y: 200 + Math.cos(Date.now() / 1000 + index) * 50,
                },
              },
              timestamp: Date.now(),
            }
            handleWebSocketMessage(message)
          }
        })
      }

      // Start cursor simulation
      const cursorInterval = setInterval(simulateCursorMovements, 2000)

      // Store cleanup function
      wsRef.current = {
        send: (data: string) => {
          // Mock send - just log the message
          console.log("[v0] Mock WebSocket send:", data)
        },
        close: () => {
          clearInterval(cursorInterval)
          setIsConnected(false)
        },
        readyState: 1, // WebSocket.OPEN
      } as any
    } catch (error) {
      console.error("[v0] Failed to connect WebSocket:", error)
      setUsers(MOCK_USERS)
    }
  }, [currentUser])

  const sendWebSocketMessage = useCallback(
    (message: Omit<WebSocketMessage, "timestamp">) => {
      if (wsRef.current && wsRef.current.readyState === 1) {
        const fullMessage: WebSocketMessage = {
          ...message,
          timestamp: Date.now(),
        }
        console.log("[v0] Mock WebSocket message sent:", fullMessage)

        // Simulate echo back for certain message types
        if (message.type === "cursor_move" || message.type === "selection_change") {
          // Don't echo back cursor/selection changes to avoid loops
          return
        }

        // Simulate receiving the message back after a short delay
        setTimeout(() => {
          handleWebSocketMessage(fullMessage)
        }, 50)
      }
    },
    [handleWebSocketMessage],
  )

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (cursorTimeoutRef.current) {
        clearTimeout(cursorTimeoutRef.current)
      }

      cursorTimeoutRef.current = setTimeout(() => {
        const cursor = { x: e.clientX, y: e.clientY }
        sendWebSocketMessage({
          type: "cursor_move",
          userId: currentUser.id,
          data: { cursor },
        })
      }, 50)
    },
    [currentUser.id, sendWebSocketMessage],
  )

  useEffect(() => {
    connectWebSocket()

    document.addEventListener("mousemove", handleMouseMove)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)

      if (wsRef.current) {
        wsRef.current.close()
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }

      if (cursorTimeoutRef.current) {
        clearTimeout(cursorTimeoutRef.current)
      }
    }
  }, [connectWebSocket, handleMouseMove, currentUser.id, sendWebSocketMessage])

  const handleElementUpdate = useCallback(
    (id: string, updates: Partial<DesignElement>) => {
      onElementUpdate(id, updates)

      sendWebSocketMessage({
        type: "element_update",
        userId: currentUser.id,
        data: { elementId: id, updates },
      })
    },
    [onElementUpdate, currentUser.id, sendWebSocketMessage],
  )

  const addComment = useCallback(
    (x: number, y: number, content: string, elementId?: string) => {
      const newComment: Comment = {
        id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.id,
        content,
        x,
        y,
        elementId,
        createdAt: new Date(),
        updatedAt: new Date(),
        resolved: false,
        replies: [],
        reactions: [],
      }

      setComments((prev) => [...prev, newComment])

      sendWebSocketMessage({
        type: "comment_add",
        userId: currentUser.id,
        data: newComment,
      })

      setNewCommentContent("")
      setIsAddingComment(false)
      setCommentPosition(null)
    },
    [currentUser.id, sendWebSocketMessage],
  )

  const resolveComment = useCallback(
    (commentId: string) => {
      const updatedComment = { id: commentId, resolved: true, updatedAt: new Date() }

      setComments((prev) =>
        prev.map((comment) => (comment.id === commentId ? { ...comment, ...updatedComment } : comment)),
      )

      sendWebSocketMessage({
        type: "comment_update",
        userId: currentUser.id,
        data: updatedComment,
      })
    },
    [currentUser.id, sendWebSocketMessage],
  )

  const addReply = useCallback(
    (commentId: string, content: string) => {
      const reply: CommentReply = {
        id: `reply-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.id,
        content,
        createdAt: new Date(),
      }

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId ? { ...comment, replies: [...comment.replies, reply] } : comment,
        ),
      )
    },
    [currentUser.id],
  )

  const addReaction = useCallback(
    (commentId: string, emoji: string) => {
      const reaction: CommentReaction = {
        id: `reaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.id,
        emoji,
      }

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId ? { ...comment, reactions: [...comment.reactions, reaction] } : comment,
        ),
      )
    },
    [currentUser.id],
  )

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (isAddingComment) {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        setCommentPosition({ x, y })
      }
    },
    [isAddingComment],
  )

  return (
    <>
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <div
          className={`flex items-center gap-1 bg-background/80 backdrop-blur-sm border rounded-lg px-3 py-2 ${
            isConnected ? "border-green-500/50" : "border-red-500/50"
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{users.filter((u) => u.isOnline).length + 1}</span>
        </div>

        <div className="flex items-center gap-1">
          {users
            .filter((u) => u.isOnline)
            .map((user) => (
              <Avatar key={user.id} className="h-8 w-8 border-2" style={{ borderColor: user.color }}>
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback style={{ backgroundColor: user.color + "20", color: user.color }}>
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            ))}
          <Avatar className="h-8 w-8 border-2" style={{ borderColor: currentUser.color }}>
            <AvatarFallback style={{ backgroundColor: currentUser.color + "20", color: currentUser.color }}>
              You
            </AvatarFallback>
          </Avatar>
        </div>

        <Button
          variant={showComments ? "default" : "outline"}
          size="sm"
          onClick={() => setShowComments(!showComments)}
          className="gap-2"
        >
          <MessageCircle className="h-4 w-4" />
          {comments.filter((c) => !c.resolved).length > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {comments.filter((c) => !c.resolved).length}
            </Badge>
          )}
        </Button>

        <Button
          variant={isAddingComment ? "default" : "outline"}
          size="sm"
          onClick={() => setIsAddingComment(!isAddingComment)}
        >
          Add Comment
        </Button>
      </div>

      <div className="fixed inset-0 pointer-events-none z-40">
        {users
          .filter((u) => u.isOnline && u.cursor && u.id !== currentUser.id)
          .map((user) => (
            <div
              key={user.id}
              className="absolute transition-all duration-100 ease-out"
              style={{
                left: user.cursor!.x,
                top: user.cursor!.y,
                transform: "translate(-2px, -2px)",
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
                  style={{ backgroundColor: user.color }}
                />
                <div
                  className="px-2 py-1 rounded text-xs font-medium text-white shadow-lg whitespace-nowrap"
                  style={{ backgroundColor: user.color }}
                >
                  {user.name}
                </div>
              </div>
            </div>
          ))}
      </div>

      <div className="fixed inset-0 pointer-events-none z-30">
        {comments.map((comment) => (
          <div key={comment.id} className="absolute pointer-events-auto" style={{ left: comment.x, top: comment.y }}>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant={comment.resolved ? "secondary" : "default"}
                  className={`h-8 w-8 rounded-full p-0 shadow-lg ${comment.resolved ? "opacity-60" : ""}`}
                >
                  <MessageCircle className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="start">
                <CommentThread
                  comment={comment}
                  users={[...users, currentUser]}
                  onResolve={() => resolveComment(comment.id)}
                  onReply={(content) => addReply(comment.id, content)}
                  onReact={(emoji) => addReaction(comment.id, emoji)}
                />
              </PopoverContent>
            </Popover>
          </div>
        ))}
      </div>

      {showComments && (
        <div className="fixed right-4 top-20 bottom-4 w-80 bg-background border rounded-lg shadow-lg z-50">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                Comments
                <Badge variant="secondary">{comments.filter((c) => !c.resolved).length} active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 h-full">
              <ScrollArea className="h-[calc(100%-4rem)] px-4">
                <div className="space-y-4 pb-4">
                  {comments.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No comments yet</p>
                      <p className="text-xs mt-1">Click "Add Comment" to start a discussion</p>
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <CommentCard
                        key={comment.id}
                        comment={comment}
                        users={[...users, currentUser]}
                        onResolve={() => resolveComment(comment.id)}
                        onReply={(content) => addReply(comment.id, content)}
                        onReact={(emoji) => addReaction(comment.id, emoji)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      )}

      {commentPosition && (
        <Dialog open={!!commentPosition} onOpenChange={() => setCommentPosition(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Comment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                placeholder="What do you think about this?"
                value={newCommentContent}
                onChange={(e) => setNewCommentContent(e.target.value)}
                className="min-h-[100px]"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setCommentPosition(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => addComment(commentPosition.x, commentPosition.y, newCommentContent)}
                  disabled={!newCommentContent.trim()}
                >
                  Add Comment
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {isAddingComment && <div className="fixed inset-0 z-20 cursor-crosshair" onClick={handleCanvasClick} />}
    </>
  )
}

function CommentThread({
  comment,
  users,
  onResolve,
  onReply,
  onReact,
}: {
  comment: Comment
  users: CollaboratorUser[]
  onResolve: () => void
  onReply: (content: string) => void
  onReact: (emoji: string) => void
}) {
  const [replyContent, setReplyContent] = useState("")
  const [showReplyInput, setShowReplyInput] = useState(false)

  const author = users.find((u) => u.id === comment.userId)

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={author?.avatar || "/placeholder.svg"} alt={author?.name} />
          <AvatarFallback style={{ backgroundColor: author?.color + "20", color: author?.color }}>
            {author?.name
              .split(" ")
              .map((n) => n[0])
              .join("") || "?"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{author?.name || "Unknown"}</span>
            <span className="text-xs text-muted-foreground">{comment.createdAt.toLocaleTimeString()}</span>
          </div>
          <p className="text-sm">{comment.content}</p>
        </div>
      </div>

      {comment.reactions.length > 0 && (
        <div className="flex items-center gap-1 ml-11">
          {comment.reactions.map((reaction) => (
            <Badge key={reaction.id} variant="secondary" className="text-xs">
              {reaction.emoji}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 ml-11">
        <Button variant="ghost" size="sm" onClick={() => setShowReplyInput(!showReplyInput)}>
          <Reply className="h-3 w-3 mr-1" />
          Reply
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onReact("👍")}>
          <Heart className="h-3 w-3 mr-1" />
          React
        </Button>
        {!comment.resolved && (
          <Button variant="ghost" size="sm" onClick={onResolve}>
            <Check className="h-3 w-3 mr-1" />
            Resolve
          </Button>
        )}
      </div>

      {comment.replies.length > 0 && (
        <div className="ml-11 space-y-2 border-l-2 border-muted pl-3">
          {comment.replies.map((reply) => {
            const replyAuthor = users.find((u) => u.id === reply.userId)
            return (
              <div key={reply.id} className="flex items-start gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={replyAuthor?.avatar || "/placeholder.svg"} alt={replyAuthor?.name} />
                  <AvatarFallback
                    className="text-xs"
                    style={{ backgroundColor: replyAuthor?.color + "20", color: replyAuthor?.color }}
                  >
                    {replyAuthor?.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("") || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs">{replyAuthor?.name || "Unknown"}</span>
                    <span className="text-xs text-muted-foreground">{reply.createdAt.toLocaleTimeString()}</span>
                  </div>
                  <p className="text-xs mt-1">{reply.content}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showReplyInput && (
        <div className="ml-11 space-y-2">
          <Textarea
            placeholder="Write a reply..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="min-h-[60px] text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowReplyInput(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onReply(replyContent)
                setReplyContent("")
                setShowReplyInput(false)
              }}
              disabled={!replyContent.trim()}
            >
              <Send className="h-3 w-3 mr-1" />
              Reply
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function CommentCard({
  comment,
  users,
  onResolve,
  onReply,
  onReact,
}: {
  comment: Comment
  users: CollaboratorUser[]
  onResolve: () => void
  onReply: (content: string) => void
  onReact: (emoji: string) => void
}) {
  const author = users.find((u) => u.id === comment.userId)

  return (
    <Card className={`${comment.resolved ? "opacity-60" : ""}`}>
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={author?.avatar || "/placeholder.svg"} alt={author?.name} />
            <AvatarFallback style={{ backgroundColor: author?.color + "20", color: author?.color }}>
              {author?.name
                .split(" ")
                .map((n) => n[0])
                .join("") || "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">{author?.name || "Unknown"}</span>
              {comment.resolved && (
                <Badge variant="secondary" className="text-xs">
                  <Check className="h-3 w-3 mr-1" />
                  Resolved
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{comment.content}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{comment.createdAt.toLocaleString()}</span>
              {comment.replies.length > 0 && <span>• {comment.replies.length} replies</span>}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
