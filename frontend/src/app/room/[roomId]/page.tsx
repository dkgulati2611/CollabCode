"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import Editor from '../../../components/Editor';
import OutputPanel from '../../../components/OutputPanel';
import LanguageSelector from '../../../components/LanguageSelector';
import RunButton from '../../../components/RunButton';
import { useAuth } from '../../../utils/authContext';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'csharp', label: 'C#' },
  { value: 'rust', label: 'Rust' },
  { value: 'swift', label: 'Swift' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'scala', label: 'Scala' },
  { value: 'perl', label: 'Perl' },
  { value: 'r', label: 'R' },
];

interface FileData {
  name: string;
  content: string;
  language: string;
  isMain?: boolean;
}

// Language detection based on file extension
const getLanguageFromExtension = (fileName: string): string => {
  const extension = fileName.toLowerCase().split('.').pop();
  switch (extension) {
    case 'js':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'typescript';
    case 'py':
      return 'python';
    case 'cpp':
    case 'cc':
    case 'cxx':
    case 'c++':
      return 'cpp';
    case 'c':
      return 'cpp';
    case 'java':
      return 'java';
    case 'go':
      return 'go';
    case 'rb':
      return 'ruby';
    case 'php':
      return 'php';
    case 'cs':
      return 'csharp';
    case 'rs':
      return 'rust';
    case 'swift':
      return 'swift';
    case 'kt':
      return 'kotlin';
    case 'scala':
    case 'sc':
      return 'scala';
    case 'pl':
      return 'perl';
    case 'r':
      return 'r';
    default:
      return 'javascript'; // Default fallback
  }
};

// Get default content based on language
const getDefaultContent = (fileName: string, language: string): string => {
  switch (language) {
    case 'javascript':
      return `// ${fileName}\n// JavaScript file\n\nconsole.log("Hello, World!");`;
    case 'typescript':
      return `// ${fileName}\n// TypeScript file\n\nconsole.log("Hello, World!");`;
    case 'python':
      return `# ${fileName}\n# Python file\n\nprint("Hello, World!")`;
    case 'cpp':
      return `// ${fileName}\n// C++ file\n\n#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}`;
    case 'java':
      return `// ${fileName}\n// Java file\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`;
    case 'go':
      return `// ${fileName}\n// Go file\n\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}`;
    case 'ruby':
      return `# ${fileName}\n# Ruby file\n\nputs "Hello, World!"`;
    case 'php':
      return `<?php\n// ${fileName}\n// PHP file\n\necho "Hello, World!";\n?>`;
    case 'csharp':
      return `// ${fileName}\n// C# file\n\nusing System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, World!");\n    }\n}`;
    case 'rust':
      return `// ${fileName}\n// Rust file\n\nfn main() {\n    println!("Hello, World!");\n}`;
    case 'swift':
      return `// ${fileName}\n// Swift file\n\nprint("Hello, World!")`;
    case 'kotlin':
      return `// ${fileName}\n// Kotlin file\n\nfun main() {\n    println("Hello, World!")\n}`;
    case 'scala':
      return `// ${fileName}\n// Scala file\n\nobject Main {\n  def main(args: Array[String]): Unit = {\n    println("Hello, World!")\n  }\n}`;
    case 'perl':
      return `# ${fileName}\n# Perl file\n\nprint "Hello, World!\\n";`;
    case 'r':
      return `# ${fileName}\n# R file\n\ncat("Hello, World!\\n")`;
    default:
      return `// ${fileName}\n// Start coding here...\n\nconsole.log("Hello, World!");`;
  }
};

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  
  const [files, setFiles] = useState<FileData[]>([
    { 
      name: 'main.js', 
      content: getDefaultContent('main.js', 'javascript'), 
      language: 'javascript', 
      isMain: true 
    }
  ]);
  const [currentFile, setCurrentFile] = useState<string>('main.js');
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [roomMembers, setRoomMembers] = useState<string[]>([]);
  const [isLeaving, setIsLeaving] = useState(false);
  const [showFilePanel, setShowFilePanel] = useState(true);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const isLeavingRef = useRef(false);
  const [isInteractionBlocked, setIsInteractionBlocked] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const socketRef = useRef<Socket | null>(null);
  const isRemoteUpdate = useRef(false);
  
  const { user, isAuthenticated } = useAuth();

  // Get current file data
  const getCurrentFileData = useCallback(() => {
    if (!files || files.length === 0) {
      return { 
        name: 'main.js', 
        content: getDefaultContent('main.js', 'javascript'), 
        language: 'javascript', 
        isMain: true 
      };
    }
    return files.find(f => f.name === currentFile) || files[0];
  }, [files, currentFile]);

  // Auto-save functionality
  const autoSave = useCallback(async (fileData: FileData) => {
    try {
      await fetch(`http://localhost:4000/api/rooms/${roomId}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: files.map(f => f.name === fileData.name ? fileData : f),
          currentFile: currentFile
        }),
      });
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }, [roomId, files, currentFile]);

  // Debounced auto-save
  const debouncedAutoSave = useCallback((fileData: FileData) => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    autoSaveTimeoutRef.current = setTimeout(() => {
      autoSave(fileData);
    }, 1000); // Save after 1 second of inactivity
  }, [autoSave]);

  // Load room data when component mounts
  useEffect(() => {
    const loadRoomData = async () => {
      try {
        const response = await fetch(`http://localhost:4000/api/rooms/${roomId}/code`);
        if (response.ok) {
          const roomData = await response.json();
          if (roomData.success) {
            if (roomData.files && Array.isArray(roomData.files) && roomData.files.length > 0) {
              setFiles(roomData.files);
              setCurrentFile(roomData.currentFile || roomData.files[0].name);
              const currentFileData = roomData.files.find((f: FileData) => f.name === (roomData.currentFile || roomData.files[0].name));
              setLanguage(currentFileData?.language || 'javascript');
            } else {
              // Legacy support for single file
              setFiles([{
                name: 'main.js',
                content: getDefaultContent('main.js', 'javascript'),
                language: 'javascript',
                isMain: true
              }]);
              setCurrentFile('main.js');
              setLanguage('javascript');
            }
            setOutput(roomData.output || "");
          }
        }
      } catch (error) {
        console.error('Failed to load room data:', error);
        // Set default files if loading fails
        setFiles([{
          name: 'main.js',
          content: getDefaultContent('main.js', 'javascript'),
          language: 'javascript',
          isMain: true
        }]);
        setCurrentFile('main.js');
        setLanguage('javascript');
      }
    };

    if (roomId) {
      loadRoomData();
    }
  }, [roomId]);

  // Socket connection
  useEffect(() => {
    if (!roomId) return;
    
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    
    socketRef.current = io("ws://localhost:4000");

    socketRef.current.on("codeUpdate", (data: { files: FileData[], currentFile: string }) => {
      isRemoteUpdate.current = true;
      if (data && data.files && Array.isArray(data.files) && data.files.length > 0) {
        setFiles(data.files);
        setCurrentFile(data.currentFile || data.files[0].name);
        const currentFileData = data.files.find(f => f.name === (data.currentFile || data.files[0].name));
        if (currentFileData) {
          setLanguage(currentFileData.language);
        }
      }
    });

    socketRef.current.on("languageUpdate", (newLanguage: string) => {
      setLanguage(newLanguage);
    });

    socketRef.current.on("outputUpdate", (newOutput: string) => {
      setOutput(newOutput);
    });

    socketRef.current.on("runResult", (result: string) => {
      setOutput(result);
      setLoading(false);
    });

    socketRef.current.on("roomMembersUpdate", (members: string[]) => {
      setRoomMembers(members);
    });

    // Join the room via socket
    socketRef.current.emit("joinRoom", roomId, user?.name || (user?.id ? `temp_${user.id.slice(0, 8)}` : null));

    return () => {
      socketRef.current?.disconnect();
    };
  }, [roomId, user]);

  // Cleanup auto-save timeout on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLeavingRef.current || isInteractionBlocked) return;
    isLeavingRef.current = true;
    setIsLeaving(true);
    setIsInteractionBlocked(true);
    
    // Immediately disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    // Navigate back to home
    router.push('/');
    
    // Reset the leaving state after a delay
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
      setIsInteractionBlocked(false);
    }, 1000);
  };

  const handleLeaveRoom = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLeavingRef.current || isInteractionBlocked) return;
    isLeavingRef.current = true;
    setIsLeaving(true);
    setIsInteractionBlocked(true);
    
    // Immediately disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    // Navigate back to home
    router.push('/');
    
    // Reset the leaving state after a delay
    setTimeout(() => {
      setIsLeaving(false);
      isLeavingRef.current = false;
      setIsInteractionBlocked(false);
    }, 1000);
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined && !isRemoteUpdate.current && files && files.length > 0) {
      const updatedFiles = files.map(f => 
        f.name === currentFile ? { ...f, content: value } : f
      );
      setFiles(updatedFiles);
      
      // Trigger auto-save
      const currentFileData = updatedFiles.find(f => f.name === currentFile);
      if (currentFileData) {
        debouncedAutoSave(currentFileData);
      }
      
      // Emit to other users
      socketRef.current?.emit('codeChange', { files: updatedFiles, currentFile });
    }
    isRemoteUpdate.current = false;
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    if (files && files.length > 0) {
      const updatedFiles = files.map(f => 
        f.name === currentFile ? { ...f, language: newLanguage } : f
      );
      setFiles(updatedFiles);
      socketRef.current?.emit('languageChange', newLanguage);
      
      // Auto-save
      const currentFileData = updatedFiles.find(f => f.name === currentFile);
      if (currentFileData) {
        debouncedAutoSave(currentFileData);
      }
    }
  };

  const handleRun = () => {
    setLoading(true);
    const currentFileData = getCurrentFileData();
    socketRef.current?.emit('runCode', { 
      code: currentFileData.content, 
      language: currentFileData.language 
    });
  };

  const handleFileSelect = (fileName: string) => {
    setCurrentFile(fileName);
    if (files && files.length > 0) {
      const fileData = files.find(f => f.name === fileName);
      if (fileData) {
        setLanguage(fileData.language);
      } else {
        // If file data not found, try to detect language from extension
        const detectedLanguage = getLanguageFromExtension(fileName);
        setLanguage(detectedLanguage);
      }
    }
  };

  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    
    const extension = newFileName.includes('.') ? '' : '.js';
    const fileName = newFileName + extension;
    
    if (files && files.some(f => f.name === fileName)) {
      alert('File already exists!');
      return;
    }
    
    const detectedLanguage = getLanguageFromExtension(fileName);
    const newFile: FileData = {
      name: fileName,
      content: getDefaultContent(fileName, detectedLanguage),
      language: detectedLanguage
    };
    
    const updatedFiles = [...(files || []), newFile];
    setFiles(updatedFiles);
    setCurrentFile(fileName);
    setLanguage(detectedLanguage);
    setNewFileName("");
    setShowNewFileInput(false);
    
    // Auto-save
    debouncedAutoSave(newFile);
    socketRef.current?.emit('codeChange', { files: updatedFiles, currentFile: fileName });
  };

  const handleDeleteFile = (fileName: string) => {
    if (!files || files.length <= 1) {
      alert('Cannot delete the last file!');
      return;
    }
    
    const updatedFiles = files.filter(f => f.name !== fileName);
    const newCurrentFile = currentFile === fileName ? updatedFiles[0].name : currentFile;
    
    setFiles(updatedFiles);
    setCurrentFile(newCurrentFile);
    const fileData = updatedFiles.find(f => f.name === newCurrentFile);
    if (fileData) {
      setLanguage(fileData.language);
    }
    
    // Auto-save
    const currentFileData = updatedFiles.find(f => f.name === newCurrentFile);
    if (currentFileData) {
      debouncedAutoSave(currentFileData);
    }
    socketRef.current?.emit('codeChange', { files: updatedFiles, currentFile: newCurrentFile });
  };

  const handleResetSandbox = () => {
    if (confirm('Are you sure you want to reset the sandbox? This will clear all files and start fresh.')) {
      const defaultFiles: FileData[] = [
        { 
          name: 'main.js', 
          content: getDefaultContent('main.js', 'javascript'), 
          language: 'javascript', 
          isMain: true 
        }
      ];
      setFiles(defaultFiles);
      setCurrentFile('main.js');
      setLanguage('javascript');
      setOutput('');
      
      // Auto-save
      debouncedAutoSave(defaultFiles[0]);
      socketRef.current?.emit('codeChange', { files: defaultFiles, currentFile: 'main.js' });
    }
  };

  // Wrapper functions to prevent double clicks
  const handleBackClick = (e: React.MouseEvent) => {
    if (isLeavingRef.current || isInteractionBlocked) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleBackToHome(e);
  };

  const handleLeaveClick = (e: React.MouseEvent) => {
    if (isLeavingRef.current || isInteractionBlocked) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleLeaveRoom(e);
  };

  const currentFileData = getCurrentFileData();

  // Ensure currentFileData is always defined
  if (!currentFileData) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "rgba(255,255,255,0.9)", padding: "2rem", borderRadius: "12px", textAlign: "center" }}>
          <h2>Loading sandbox...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 384, height: 384, background: "rgba(59,130,246,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      <div style={{ position: "absolute", bottom: 0, left: "50%", width: 384, height: 384, background: "rgba(244,114,182,0.2)", borderRadius: "50%", filter: "blur(32px)", zIndex: 0, animation: "pulse 2s infinite alternate" }} />
      
      <div style={{ width: "100%", maxWidth: 1200, margin: "32px auto 0 auto" }}>
        {/* Header with back/leave buttons and room info */}
        <div style={{ 
          maxWidth: 1200, 
          margin: "0 auto", 
          padding: "1rem", 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          background: "rgba(255,255,255,0.9)",
          borderRadius: "16px 16px 0 0",
          borderBottom: "1px solid #e2e8f0"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={handleBackClick}
              disabled={isLeaving || isLeavingRef.current}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: (isLeaving || isLeavingRef.current) ? "#9ca3af" : "#6b7280",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: (isLeaving || isLeavingRef.current) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                opacity: (isLeaving || isLeavingRef.current) ? 0.6 : 1,
                pointerEvents: (isLeaving || isLeavingRef.current) ? "none" : "auto",
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none"
              }}
              onMouseDown={(e) => {
                if (isLeaving || isLeavingRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {(isLeaving || isLeavingRef.current) ? "..." : "← Back"}
            </button>
            <span style={{ 
              padding: "4px 12px", 
              borderRadius: 8, 
              background: "#dbeafe", 
              color: "#1e40af", 
              fontFamily: "monospace", 
              fontSize: 14, 
              fontWeight: 600
            }}>
              Sandbox: {roomId}
            </span>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Room Members */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, color: "#6b7280", fontWeight: 500 }}>
                Members ({roomMembers.length}):
              </span>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {roomMembers.map((member, index) => (
                  <span
                    key={index}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 12,
                      background: "#f3f4f6",
                      color: "#374151",
                      fontSize: 12,
                      fontWeight: 500
                    }}
                  >
                    {member.startsWith('temp_') ? `Guest_${member.slice(5, 9)}` : member}
                  </span>
                ))}
              </div>
            </div>
            
            <button
              onClick={handleLeaveClick}
              disabled={isLeaving || isLeavingRef.current}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: (isLeaving || isLeavingRef.current) ? "#9ca3af" : "#ef4444",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: (isLeaving || isLeavingRef.current) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                opacity: (isLeaving || isLeavingRef.current) ? 0.6 : 1,
                pointerEvents: (isLeaving || isLeavingRef.current) ? "none" : "auto",
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none"
              }}
              onMouseDown={(e) => {
                if (isLeaving || isLeavingRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {(isLeaving || isLeavingRef.current) ? "Leaving..." : "Leave Room"}
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
            <button
              onClick={() => setShowFilePanel(!showFilePanel)}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "#3b82f6",
                color: "#fff",
                fontWeight: 600,
                fontSize: 12,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {showFilePanel ? "Hide Files" : "Show Files"}
            </button>
            
            <button
              onClick={() => setShowNewFileInput(true)}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "#10b981",
                color: "#fff",
                fontWeight: 600,
                fontSize: 12,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              + New File
            </button>
            
            <button
              onClick={handleResetSandbox}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "#f59e0b",
                color: "#fff",
                fontWeight: 600,
                fontSize: 12,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              Reset Sandbox
            </button>
            
            <LanguageSelector value={language} onChange={handleLanguageChange} options={LANGUAGES} />
            <RunButton onClick={handleRun} loading={loading} />
          </div>
        </div>
        
        {/* Main Content */}
        <div style={{ display: "flex", gap: 16, maxWidth: 1200, margin: "0 auto" }}>
          {/* File Panel */}
          {showFilePanel && (
            <div style={{ 
              width: 250, 
              background: "rgba(255,255,255,0.9)", 
              borderRadius: "12px", 
              padding: "16px",
              height: "fit-content",
              boxShadow: "0 4px 16px rgba(0,0,0,0.1)"
            }}>
              <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#374151" }}>
                Files
              </h3>
              
              {showNewFileInput && (
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="filename.js"
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: 4,
                      border: "1px solid #d1d5db",
                      fontSize: 12,
                      marginBottom: 4
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateFile()}
                  />
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      onClick={handleCreateFile}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 4,
                        background: "#10b981",
                        color: "#fff",
                        fontSize: 10,
                        border: "none",
                        cursor: "pointer"
                      }}
                    >
                      Create
                    </button>
                    <button
                      onClick={() => {
                        setShowNewFileInput(false);
                        setNewFileName("");
                      }}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 4,
                        background: "#6b7280",
                        color: "#fff",
                        fontSize: 10,
                        border: "none",
                        cursor: "pointer"
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {files.map((file) => (
                  <div
                    key={file.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "6px 8px",
                      borderRadius: 6,
                      background: currentFile === file.name ? "#dbeafe" : "transparent",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                      <span
                        onClick={() => handleFileSelect(file.name)}
                        style={{
                          fontSize: 12,
                          color: currentFile === file.name ? "#1e40af" : "#374151",
                          fontWeight: currentFile === file.name ? 600 : 400,
                          flex: 1
                        }}
                      >
                        {file.name}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: "2px 6px",
                          borderRadius: 4,
                          background: "#f3f4f6",
                          color: "#6b7280",
                          fontWeight: 500
                        }}
                      >
                        {file.language}
                      </span>
                    </div>
                    {files.length > 1 && (
                      <button
                        onClick={() => handleDeleteFile(file.name)}
                        style={{
                          padding: "2px 6px",
                          borderRadius: 4,
                          background: "#ef4444",
                          color: "#fff",
                          fontSize: 10,
                          border: "none",
                          cursor: "pointer"
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Editor and Output */}
          <div style={{ flex: 1 }}>
            {/* Main Card */}
            <div style={{ borderRadius: "0 0 24px 24px", background: "rgba(255,255,255,0.8)", boxShadow: "0 8px 32px rgba(0,0,0,0.12)", border: "1px solid #dbeafe", padding: 24 }}>
              <div style={{ marginBottom: 16, padding: "8px 12px", background: "#f3f4f6", borderRadius: 8, fontSize: 14, color: "#374151", fontWeight: 500 }}>
                {currentFileData?.name} ({currentFileData?.language})
              </div>
              <Editor value={currentFileData?.content || ""} onChange={handleEditorChange} language={language === "cpp" ? "cpp" : language} />
              <OutputPanel output={output} error={output.toLowerCase().includes("error") || output.toLowerCase().includes("exception") || output.toLowerCase().includes("syntaxerror")}/>
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}