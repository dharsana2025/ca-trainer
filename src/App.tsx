import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Briefcase, 
  MessageSquare, 
  Plus, 
  Folder, 
  Tag, 
  Trash2, 
  Edit3, 
  Globe, 
  ChevronRight, 
  ChevronDown, 
  Send, 
  Sparkles, 
  Menu, 
  X, 
  Search, 
  ArrowRight, 
  ExternalLink, 
  Check, 
  BookOpen, 
  Award, 
  HelpCircle,
  FileText,
  User,
  AlertTriangle,
  Database
} from 'lucide-react';

interface TrackedSkill {
  id: string;
  name: string;
  status: 'learning' | 'mastered';
  updatedAt: string;
}

interface TrackedProject {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'in_progress' | 'completed';
  updatedAt: string;
}

interface Project {
  id: string;
  name: string;
  userId: string;
  createdAt: any;
}

interface Chat {
  id: string;
  title: string;
  userId: string;
  projectId?: string | null;
  topics?: string[];
  createdAt: any;
  updatedAt: any;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  groundingMetadata?: any;
  createdAt: any;
}

const stripTrackerTags = (content: string) => {
  return content
    .replace(/\[ADD_SKILL:\s*([^\]]+)\]/gi, '')
    .replace(/\[COMPLETE_SKILL:\s*([^\]]+)\]/gi, '')
    .replace(/\[ADD_PROJECT:\s*([^\]]+)\]/gi, '')
    .replace(/\[COMPLETE_PROJECT:\s*([^\]]+)\]/gi, '')
    .trim();
};

const renderMessageContent = (content: string) => {
  const cleanContent = stripTrackerTags(content);
  const errorRegex = /\[Error:\s*([\s\S]+?)\]/;
  const match = cleanContent.match(errorRegex);

  const markdownComponents = {
    h1: ({ node, ...props }: any) => <h1 className="text-base font-extrabold text-slate-900 mt-5 mb-2 border-b border-slate-100 pb-1" {...props} />,
    h2: ({ node, ...props }: any) => <h2 className="text-sm font-bold text-slate-900 mt-4 mb-2" {...props} />,
    h3: ({ node, ...props }: any) => <h3 className="text-xs font-bold text-slate-800 mt-3.5 mb-1.5" {...props} />,
    p: ({ node, ...props }: any) => <p className="leading-relaxed text-[13px] text-slate-700 mb-2.5 last:mb-0" {...props} />,
    ul: ({ node, ...props }: any) => <ul className="list-disc pl-5 space-y-1.5 mb-3 text-[13px] text-slate-700" {...props} />,
    ol: ({ node, ...props }: any) => <ol className="list-decimal pl-5 space-y-1.5 mb-3 text-[13px] text-slate-700" {...props} />,
    li: ({ node, ...props }: any) => <li className="pl-0.5" {...props} />,
    strong: ({ node, ...props }: any) => <strong className="font-bold text-slate-900" {...props} />,
    em: ({ node, ...props }: any) => <em className="italic text-slate-800" {...props} />,
    code: ({ node, className, children, ...props }: any) => {
      const isBlock = typeof children === 'string' && children.includes('\n');
      if (isBlock) {
        return (
          <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-[11px] overflow-x-auto my-3.5 border border-slate-800 shadow-inner leading-relaxed select-text">
            <code {...props}>{children}</code>
          </pre>
        );
      }
      return (
        <code className="bg-slate-100 text-indigo-700 font-mono text-xs px-1.5 py-0.5 rounded font-semibold" {...props}>
          {children}
        </code>
      );
    },
    blockquote: ({ node, ...props }: any) => (
      <blockquote className="border-l-4 border-indigo-500 pl-4 italic text-slate-500 my-3 bg-indigo-50/20 py-1 pr-2 rounded-r-lg" {...props} />
    ),
    a: ({ node, ...props }: any) => (
      <a className="text-indigo-600 hover:text-indigo-800 underline font-semibold transition-colors" target="_blank" rel="noopener noreferrer" {...props} />
    ),
    table: ({ node, ...props }: any) => (
      <div className="overflow-x-auto my-4 border border-slate-200 rounded-xl shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-[12px] text-slate-700" {...props} />
      </div>
    ),
    thead: ({ node, ...props }: any) => <thead className="bg-slate-50 font-semibold text-slate-900 text-[11px] uppercase tracking-wider" {...props} />,
    tbody: ({ node, ...props }: any) => <tbody className="divide-y divide-slate-200 bg-white" {...props} />,
    tr: ({ node, ...props }: any) => <tr className="hover:bg-slate-50/50 transition-colors" {...props} />,
    th: ({ node, ...props }: any) => <th className="px-4 py-2.5 text-left font-bold" {...props} />,
    td: ({ node, ...props }: any) => <td className="px-4 py-2.5 text-slate-650" {...props} />,
  };

  if (match) {
    const errorText = match[1];
    const normalText = cleanContent.replace(errorRegex, '').trim();
    return (
      <div className="space-y-4">
        {normalText && (
          <div className="markdown-body text-sm leading-relaxed text-slate-800">
            <ReactMarkdown components={markdownComponents}>
              {normalText}
            </ReactMarkdown>
          </div>
        )}
        <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-800">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-700">API Notice</h4>
            <p className="text-xs font-medium leading-relaxed">{errorText}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="markdown-body text-sm leading-relaxed text-slate-800">
      <ReactMarkdown components={markdownComponents}>
        {cleanContent}
      </ReactMarkdown>
    </div>
  );
};

export default function App() {
  const user = null;
  const isLocalMode = true;
  const loadingAuth = false;
  const handleSignIn = () => {};

  // Local storage collections
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const localProjs = localStorage.getItem('careertrainer_projects');
      return localProjs ? JSON.parse(localProjs) : [];
    } catch {
      return [];
    }
  });
  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const localChats = localStorage.getItem('careertrainer_chats');
      return localChats ? JSON.parse(localChats) : [];
    } catch {
      return [];
    }
  });
  const [messages, setMessages] = useState<Message[]>([]);

  // Selection states
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeProjectFilterId, setActiveProjectFilterId] = useState<string | null>(null);
  const [activeTopicFilter, setActiveTopicFilter] = useState<string | null>(null);
  
  // UI Panels
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAssignProjectModal, setShowAssignProjectModal] = useState(false);
  const [projectToAssignOnNewChat, setProjectToAssignOnNewChat] = useState<string>('none');
  
  // Input fields
  const [inputMessage, setInputMessage] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [showNewProjectInput, setShowNewProjectInput] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingChatTitle, setEditingChatTitle] = useState('');

  // Streaming states
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [streamingMetadata, setStreamingMetadata] = useState<any>(null);

  // Model selection state
  const [selectedModel, setSelectedModel] = useState<string>(() => localStorage.getItem('careertrainer_model') || 'gemini-3.5-flash');

  // Google Search Grounding toggle (Defaults to false to use free tier & avoid quota limits)
  const [useSearchGrounding, setUseSearchGrounding] = useState<boolean>(() => {
    const stored = localStorage.getItem('careertrainer_use_search_grounding');
    return stored === 'true'; // Default is false when not set
  });

  // Expanded states for search grounding
  const [expandedGroundingIds, setExpandedGroundingIds] = useState<{ [key: string]: boolean }>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Skills and Portfolio Tracker States
  const [trackedSkills, setTrackedSkills] = useState<TrackedSkill[]>(() => {
    try {
      const local = localStorage.getItem('careertrainer_tracked_skills');
      return local ? JSON.parse(local) : [
        { id: 'sk_1', name: 'SQL Window Functions', status: 'learning', updatedAt: new Date().toISOString() },
        { id: 'sk_2', name: 'Simple Linear Regression Interpretation', status: 'learning', updatedAt: new Date().toISOString() },
        { id: 'sk_3', name: 'Python Pandas DataFrames', status: 'mastered', updatedAt: new Date().toISOString() }
      ];
    } catch {
      return [];
    }
  });

  const [trackedProjects, setTrackedProjects] = useState<TrackedProject[]>(() => {
    try {
      const local = localStorage.getItem('careertrainer_tracked_projects');
      return local ? JSON.parse(local) : [
        { id: 'pr_1', name: 'Netflix Retention Metric Rebuild', description: 'Rebuilt Netflix retention metrics query & logistic regression mock model.', status: 'in_progress', updatedAt: new Date().toISOString() }
      ];
    } catch {
      return [];
    }
  });

  const [isTrackerOpen, setIsTrackerOpen] = useState(true);
  const [hasTrackerUpdatePulse, setHasTrackerUpdatePulse] = useState(false);
  const [trackerTab, setTrackerTab] = useState<'skills' | 'projects'>('skills');

  // Input states for tracker
  const [showAddSkillForm, setShowAddSkillForm] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillStatus, setNewSkillStatus] = useState<'learning' | 'mastered'>('learning');

  const [showAddProjectForm, setShowAddProjectForm] = useState(false);
  const [newTrackedProjName, setNewTrackedProjName] = useState('');
  const [newTrackedProjDesc, setNewTrackedProjDesc] = useState('');
  const [newTrackedProjStatus, setNewTrackedProjStatus] = useState<'planning' | 'in_progress' | 'completed'>('planning');

  const handleAddTrackedSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    const newSkill: TrackedSkill = {
      id: 'sk_manual_' + Date.now().toString(),
      name: newSkillName.trim(),
      status: newSkillStatus,
      updatedAt: new Date().toISOString()
    };
    const updated = [...trackedSkills, newSkill];
    setTrackedSkills(updated);
    localStorage.setItem('careertrainer_tracked_skills', JSON.stringify(updated));
    setNewSkillName('');
    setShowAddSkillForm(false);
  };

  const handleToggleSkillStatus = (skillId: string) => {
    const updated = trackedSkills.map(sk => {
      if (sk.id === skillId) {
        return {
          ...sk,
          status: sk.status === 'learning' ? 'mastered' : 'learning' as 'learning' | 'mastered',
          updatedAt: new Date().toISOString()
        };
      }
      return sk;
    });
    setTrackedSkills(updated);
    localStorage.setItem('careertrainer_tracked_skills', JSON.stringify(updated));
  };

  const handleDeleteTrackedSkill = (skillId: string) => {
    const updated = trackedSkills.filter(sk => sk.id !== skillId);
    setTrackedSkills(updated);
    localStorage.setItem('careertrainer_tracked_skills', JSON.stringify(updated));
  };

  const handleAddTrackedProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrackedProjName.trim()) return;
    const newProj: TrackedProject = {
      id: 'pr_manual_' + Date.now().toString(),
      name: newTrackedProjName.trim(),
      description: newTrackedProjDesc.trim() || 'No description provided.',
      status: newTrackedProjStatus,
      updatedAt: new Date().toISOString()
    };
    const updated = [...trackedProjects, newProj];
    setTrackedProjects(updated);
    localStorage.setItem('careertrainer_tracked_projects', JSON.stringify(updated));
    setNewTrackedProjName('');
    setNewTrackedProjDesc('');
    setShowAddProjectForm(false);
  };

  const handleUpdateProjectStatus = (projId: string, status: 'planning' | 'in_progress' | 'completed') => {
    const updated = trackedProjects.map(pr => {
      if (pr.id === projId) {
        return {
          ...pr,
          status,
          updatedAt: new Date().toISOString()
        };
      }
      return pr;
    });
    setTrackedProjects(updated);
    localStorage.setItem('careertrainer_tracked_projects', JSON.stringify(updated));
  };

  const handleDeleteTrackedProject = (projId: string) => {
    const updated = trackedProjects.filter(pr => pr.id !== projId);
    setTrackedProjects(updated);
    localStorage.setItem('careertrainer_tracked_projects', JSON.stringify(updated));
  };

  const parseTrackerTags = (content: string) => {
    const addSkillRegex = /\[ADD_SKILL:\s*([^\]]+)\]/gi;
    const completeSkillRegex = /\[COMPLETE_SKILL:\s*([^\]]+)\]/gi;
    const addProjectRegex = /\[ADD_PROJECT:\s*([^\]]+)\]/gi;
    const completeProjectRegex = /\[COMPLETE_PROJECT:\s*([^\]]+)\]/gi;

    let skillAdded = false;
    let skillCompleted = false;
    let projectAdded = false;
    let projectCompleted = false;

    // Use current states inside functional update or capture them safely
    setTrackedSkills(prevSkills => {
      let currentSkills = [...prevSkills];
      let match;
      
      addSkillRegex.lastIndex = 0;
      while ((match = addSkillRegex.exec(content)) !== null) {
        const skillName = match[1].trim();
        if (skillName && !currentSkills.some(s => s.name.toLowerCase() === skillName.toLowerCase())) {
          currentSkills.push({
            id: 'sk_auto_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name: skillName,
            status: 'learning',
            updatedAt: new Date().toISOString()
          });
          skillAdded = true;
        }
      }

      completeSkillRegex.lastIndex = 0;
      while ((match = completeSkillRegex.exec(content)) !== null) {
        const skillName = match[1].trim();
        const existingIdx = currentSkills.findIndex(s => s.name.toLowerCase() === skillName.toLowerCase());
        if (existingIdx !== -1) {
          if (currentSkills[existingIdx].status !== 'mastered') {
            currentSkills[existingIdx] = {
              ...currentSkills[existingIdx],
              status: 'mastered',
              updatedAt: new Date().toISOString()
            };
            skillCompleted = true;
          }
        } else if (skillName) {
          currentSkills.push({
            id: 'sk_auto_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name: skillName,
            status: 'mastered',
            updatedAt: new Date().toISOString()
          });
          skillCompleted = true;
        }
      }

      if (skillAdded || skillCompleted) {
        localStorage.setItem('careertrainer_tracked_skills', JSON.stringify(currentSkills));
      }
      return currentSkills;
    });

    setTrackedProjects(prevProjects => {
      let currentProjects = [...prevProjects];
      let match;

      addProjectRegex.lastIndex = 0;
      while ((match = addProjectRegex.exec(content)) !== null) {
        const projectName = match[1].trim();
        if (projectName && !currentProjects.some(p => p.name.toLowerCase() === projectName.toLowerCase())) {
          currentProjects.push({
            id: 'pr_auto_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name: projectName,
            description: 'Suggested by Career Trainer during coaching.',
            status: 'in_progress',
            updatedAt: new Date().toISOString()
          });
          projectAdded = true;
        }
      }

      completeProjectRegex.lastIndex = 0;
      while ((match = completeProjectRegex.exec(content)) !== null) {
        const projectName = match[1].trim();
        const existingIdx = currentProjects.findIndex(p => p.name.toLowerCase() === projectName.toLowerCase());
        if (existingIdx !== -1) {
          if (currentProjects[existingIdx].status !== 'completed') {
            currentProjects[existingIdx] = {
              ...currentProjects[existingIdx],
              status: 'completed',
              updatedAt: new Date().toISOString()
            };
            projectCompleted = true;
          }
        } else if (projectName) {
          currentProjects.push({
            id: 'pr_auto_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name: projectName,
            description: 'Suggested by Career Trainer during coaching.',
            status: 'completed',
            updatedAt: new Date().toISOString()
          });
          projectCompleted = true;
        }
      }

      if (projectAdded || projectCompleted) {
        localStorage.setItem('careertrainer_tracked_projects', JSON.stringify(currentProjects));
      }
      return currentProjects;
    });

    // Pulse notification
    setHasTrackerUpdatePulse(true);
    setIsTrackerOpen(true);
    setTimeout(() => setHasTrackerUpdatePulse(false), 5000);
  };

  // Listen to Messages for current Chat
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    try {
      const localMsgs = localStorage.getItem(`careertrainer_messages_${activeChatId}`);
      if (localMsgs) {
        setMessages(JSON.parse(localMsgs));
      } else {
        setMessages([]);
      }
    } catch (e) {
      setMessages([]);
    }
  }, [activeChatId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage, isGenerating]);

  // Handle textarea autosize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputMessage]);

  const handleResetSession = () => {
    if (!confirm('Are you sure you want to reset your coaching session? All your projects, chats, and roadmap histories will be cleared.')) return;
    try {
      localStorage.removeItem('careertrainer_projects');
      localStorage.removeItem('careertrainer_chats');
      chats.forEach(c => {
        localStorage.removeItem(`careertrainer_messages_${c.id}`);
      });
      setProjects([]);
      setChats([]);
      setMessages([]);
      setActiveChatId(null);
    } catch (error) {
      console.error('Session reset failed:', error);
    }
  };

  // Add new project
  const handleCreateProject = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newProjectName.trim()) return;

    const newProj: Project = {
      id: 'p_' + Date.now().toString(),
      name: newProjectName.trim(),
      userId: 'guest',
      createdAt: new Date().toISOString()
    };
    const updatedProjs = [newProj, ...projects];
    setProjects(updatedProjs);
    localStorage.setItem('careertrainer_projects', JSON.stringify(updatedProjs));
    setNewProjectName('');
    setShowNewProjectInput(false);
  };

  // Delete project and unassign chats
  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project? Associated chats will be unassigned but not deleted.')) return;

    const updatedProjs = projects.filter(p => p.id !== projectId);
    setProjects(updatedProjs);
    localStorage.setItem('careertrainer_projects', JSON.stringify(updatedProjs));

    const updatedChats = chats.map(c => {
      if (c.projectId === projectId) {
        return { ...c, projectId: null };
      }
      return c;
    });
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));

    if (activeProjectFilterId === projectId) {
      setActiveProjectFilterId(null);
    }
  };

  // Start new chat process
  const handleNewChatInitiate = () => {
    setProjectToAssignOnNewChat('none');
    setShowAssignProjectModal(true);
  };

  const handleCreateChat = async (initialUserMessage?: string) => {
    setShowAssignProjectModal(false);

    const targetProjectId = projectToAssignOnNewChat === 'none' ? null : projectToAssignOnNewChat;

    const chatId = 'c_' + Date.now().toString();
    const newChat: Chat = {
      id: chatId,
      userId: 'guest',
      projectId: targetProjectId,
      title: initialUserMessage 
        ? (initialUserMessage.length > 30 ? initialUserMessage.substring(0, 30) + '...' : initialUserMessage)
        : 'New Chat',
      topics: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updatedChats = [newChat, ...chats];
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));
    setActiveChatId(chatId);
    setIsSidebarOpen(false);

    if (initialUserMessage) {
      await sendMessage(chatId, initialUserMessage, []);
      // Trigger title and topic auto-generation in background
      triggerBackgroundMetas(chatId, initialUserMessage);
    }
  };

  // Delete chat
  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    localStorage.removeItem(`careertrainer_messages_${chatId}`);
    const updatedChats = chats.filter(c => c.id !== chatId);
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));

    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  // Rename Chat
  const handleRenameChat = async (chatId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChatTitle.trim()) return;

    const updatedChats = chats.map(c => {
      if (c.id === chatId) {
        return { ...c, title: editingChatTitle.trim() };
      }
      return c;
    });
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));
    setEditingChatId(null);
  };

  // Assign Chat to Project
  const handleAssignChatToProject = async (chatId: string, projId: string | null) => {
    const updatedChats = chats.map(c => {
      if (c.id === chatId) {
        return { ...c, projectId: projId };
      }
      return c;
    });
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));
  };

  // Trigger background title generation and topic tags using server endpoints
  const triggerBackgroundMetas = async (chatId: string, message: string) => {
    try {
      // 1. Generate Title
      fetch('/api/chat/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstMessage: message })
      }).then(res => res.json())
        .then(async (data) => {
          if (data.title) {
            setChats(prev => {
              const updated = prev.map(c => c.id === chatId ? { ...c, title: data.title } : c);
              localStorage.setItem('careertrainer_chats', JSON.stringify(updated));
              return updated;
            });
          }
        }).catch(err => console.error('Background title generation failed', err));

      // 2. Generate Topics
      fetch('/api/chat/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstMessage: message })
      }).then(res => res.json())
        .then(async (data) => {
          if (data.topics && Array.isArray(data.topics)) {
            setChats(prev => {
              const updated = prev.map(c => c.id === chatId ? { ...c, topics: data.topics } : c);
              localStorage.setItem('careertrainer_chats', JSON.stringify(updated));
              return updated;
            });
          }
        }).catch(err => console.error('Background topic tag generation failed', err));

    } catch (err) {
      console.error('Metadata generation error:', err);
    }
  };

  // Submit main prompt
  const handlePromptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isGenerating) return;

    const messageText = inputMessage.trim();
    setInputMessage('');

    if (!activeChatId) {
      // If no active chat, create new chat first
      setProjectToAssignOnNewChat('none');
      // Create chat with initial message
      await handleCreateChat(messageText);
    } else {
      await sendMessage(activeChatId, messageText, messages);
    }
  };

  // Main sending and streaming function
  const sendMessage = async (chatId: string, text: string, currentHistory: Message[]) => {
    setIsGenerating(true);
    setStreamingMessage('');
    setStreamingMetadata(null);

    const newUserMsg: Message = {
      id: 'm_user_' + Date.now().toString(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString()
    };

    const updatedMsgs = [...currentHistory, newUserMsg];
    setMessages(updatedMsgs);
    localStorage.setItem(`careertrainer_messages_${chatId}`, JSON.stringify(updatedMsgs));

    const updatedChats = chats.map(c => c.id === chatId ? { ...c, updatedAt: new Date().toISOString() } : c);
    setChats(updatedChats);
    localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChats));

    // Combine history plus current user message
    const apiMessages = [
      ...currentHistory.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: text }
    ];

    let textAccumulator = '';
    let groundingMetadata: any = null;

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: apiMessages, 
          model: selectedModel,
          useSearchGrounding: useSearchGrounding
        })
      });

      if (!response.body) {
        throw new Error('No streaming body returned');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.type === 'text') {
              textAccumulator += data.text;
              setStreamingMessage(textAccumulator);
            } else if (data.type === 'grounding') {
              groundingMetadata = data.metadata;
              setStreamingMetadata(groundingMetadata);
            } else if (data.type === 'error') {
              console.error('Server generation error:', data.message);
              textAccumulator += `\n[Error: ${data.message}]`;
              setStreamingMessage(textAccumulator);
            }
          } catch (e) {
            // Occasional partial line parsing failures can occur during network chunking
          }
        }
      }

      const newModelMsg: Message = {
        id: 'm_model_' + Date.now().toString(),
        role: 'model',
        content: textAccumulator,
        groundingMetadata: groundingMetadata || null,
        createdAt: new Date().toISOString()
      };

      const finalMsgs = [...currentHistory, newUserMsg, newModelMsg];
      setMessages(finalMsgs);
      localStorage.setItem(`careertrainer_messages_${chatId}`, JSON.stringify(finalMsgs));

      const updatedChatsWithTime = chats.map(c => c.id === chatId ? { ...c, updatedAt: new Date().toISOString() } : c);
      setChats(updatedChatsWithTime);
      localStorage.setItem('careertrainer_chats', JSON.stringify(updatedChatsWithTime));

      // Parse tracker updates from model message
      parseTrackerTags(textAccumulator);

      // Check if this was the first exchange of a chat, and trigger tags if topics not present
      const chatObj = chats.find(c => c.id === chatId);
      if (chatObj && (!chatObj.topics || chatObj.topics.length === 0) && currentHistory.length === 0) {
        triggerBackgroundMetas(chatId, text);
      }

    } catch (error) {
      console.error('Streaming connection failed:', error);
      
      const failModelMsg: Message = {
        id: 'm_model_fail_' + Date.now().toString(),
        role: 'model',
        content: 'I apologize, but I encountered a connection issue while generating a reply. Please try again.',
        createdAt: new Date().toISOString()
      };

      const finalMsgs = [...currentHistory, newUserMsg, failModelMsg];
      setMessages(finalMsgs);
      localStorage.setItem(`careertrainer_messages_${chatId}`, JSON.stringify(finalMsgs));
    } finally {
      setIsGenerating(false);
      setStreamingMessage('');
      setStreamingMetadata(null);
    }
  };

  // Suggest topics list dynamically based on all user's chats
  const allTopicTags = Array.from(
    new Set(chats.flatMap(c => c.topics || []))
  ).filter(t => t);

  // Toggle custom grounding info expanded panel
  const toggleGrounding = (msgId: string) => {
    setExpandedGroundingIds(prev => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden font-sans">
      {/* SIDEBAR */}
      <aside 
            id="sidebar"
            className={`fixed inset-y-0 left-0 z-40 flex flex-col w-64 bg-white text-slate-800 border-r border-slate-200 transition-transform duration-300 transform md:translate-x-0 md:static ${
              isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } flex-shrink-0`}
          >
            {/* Header / Brand */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-sm">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-850 tracking-wide leading-tight">Career Trainer</h2>
                  <p className="text-[10px] text-slate-400">Your Personal Career Advisor</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg md:hidden text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sidebar Controls */}
            <div className="p-4 border-b border-slate-100">
              <button
                onClick={handleNewChatInitiate}
                id="new-chat-btn"
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-indigo-700 shadow-sm transition-all duration-250 cursor-pointer text-xs"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </button>
            </div>

            {/* SCROLLABLE SIDEBAR BODY */}
            <div className="flex-grow overflow-y-auto p-3 space-y-6 custom-scrollbar">
              
              {/* PROJECTS SECTION */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Projects</h3>
                  <button 
                    onClick={() => setShowNewProjectInput(!showNewProjectInput)}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition-colors"
                    title="New Project"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {showNewProjectInput && (
                  <form onSubmit={handleCreateProject} className="flex gap-1.5 px-2 mb-3">
                    <input
                      type="text"
                      placeholder="Project name..."
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      className="flex-1 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-850 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                      autoFocus
                    />
                    <button 
                      type="submit" 
                      className="px-2.5 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-md hover:bg-indigo-700 cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                )}

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setActiveProjectFilterId(null);
                      setActiveTopicFilter(null);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors text-left ${
                      !activeProjectFilterId && !activeTopicFilter
                        ? 'bg-slate-100 text-slate-900 border border-slate-200/60 font-semibold'
                        : 'hover:bg-slate-50 text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>
                    <span>All Conversations</span>
                  </button>

                  {projects.map((proj) => {
                    const isSelected = activeProjectFilterId === proj.id;
                    const projectChats = chats.filter(c => c.projectId === proj.id);

                    return (
                      <div key={proj.id} className="space-y-0.5">
                        <div
                          onClick={() => {
                            setActiveProjectFilterId(proj.id);
                            setActiveTopicFilter(null);
                          }}
                          className={`group flex items-center justify-between px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-indigo-50/50 text-indigo-700 border border-indigo-100/60 font-semibold' 
                              : 'hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                            <span className="truncate max-w-[130px]">{proj.name}</span>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/50 font-medium">
                              {projectChats.length}
                            </span>
                            <button
                              onClick={(e) => handleDeleteProject(proj.id, e)}
                              className="p-0.5 hover:text-red-600 text-slate-400 rounded hover:bg-slate-100"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* If project selected, show chats nested */}
                        {isSelected && (
                          <div className="pl-4 space-y-0.5 border-l border-slate-200 ml-3.5 my-0.5">
                            {projectChats.length === 0 ? (
                              <p className="text-[10px] text-slate-400 py-1 pl-2 italic">No chats in project</p>
                            ) : (
                              projectChats.map(chat => (
                                <div
                                  key={chat.id}
                                  onClick={() => setActiveChatId(chat.id)}
                                  className={`group flex items-center justify-between px-2 py-1 text-[11px] rounded-md cursor-pointer transition-colors ${
                                    activeChatId === chat.id 
                                      ? 'bg-slate-100 text-slate-900 font-semibold border-l-2 border-indigo-500 pl-1.5' 
                                      : 'hover:bg-slate-50 text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  <span className="truncate max-w-[120px]">{chat.title}</span>
                                  <button
                                    onClick={(e) => handleDeleteChat(chat.id, e)}
                                    className="p-0.5 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600"
                                    title="Delete Chat"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TOPICS SECTION */}
              {allTopicTags.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">Suggested Topics</h3>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {allTopicTags.map((tag) => {
                      const isSelected = activeTopicFilter === tag;
                      return (
                        <button
                          key={tag}
                          onClick={() => {
                            setActiveTopicFilter(isSelected ? null : tag);
                            setActiveProjectFilterId(null);
                          }}
                          className={`text-[10px] px-2 py-0.5 rounded transition-all cursor-pointer border font-medium ${
                            isSelected
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* RECENT CHATS SECTION */}
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">Recent Chats</h3>
                <div className="space-y-1">
                  {chats
                    .filter(c => {
                      // Filter by project or topic if active
                      if (activeProjectFilterId) return c.projectId === activeProjectFilterId;
                      if (activeTopicFilter) return c.topics?.includes(activeTopicFilter);
                      return !c.projectId; // Default recent chats are unassigned
                    })
                    .map((chat) => {
                      const isSelected = activeChatId === chat.id;
                      const isEditing = editingChatId === chat.id;

                      return (
                        <div
                          key={chat.id}
                          onClick={() => !isEditing && setActiveChatId(chat.id)}
                          className={`group relative flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md cursor-pointer border transition-colors ${
                            isSelected 
                              ? 'bg-slate-100 text-slate-900 border-slate-200/60 font-semibold shadow-sm' 
                              : 'hover:bg-slate-50 text-slate-500 hover:text-slate-700 border-transparent'
                          }`}
                        >
                          <div className="flex-1 truncate pr-2">
                            {isEditing ? (
                              <form 
                                onSubmit={(e) => handleRenameChat(chat.id, e)}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1"
                              >
                                <input
                                  type="text"
                                  value={editingChatTitle}
                                  onChange={(e) => setEditingChatTitle(e.target.value)}
                                  className="w-full px-1.5 py-0.5 text-xs bg-white border border-slate-200 rounded text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                  autoFocus
                                />
                                <button type="submit" className="p-0.5 text-indigo-600 hover:text-indigo-700">
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </form>
                            ) : (
                              <span>{chat.title}</span>
                            )}
                          </div>

                          {!isEditing && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {/* Rename button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingChatId(chat.id);
                                  setEditingChatTitle(chat.title);
                                }}
                                className="p-0.5 hover:text-slate-800 text-slate-400 rounded hover:bg-slate-200"
                                title="Rename Chat"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>

                              {/* Assign project button */}
                              <select
                                value={chat.projectId || ''}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleAssignChatToProject(chat.id, e.target.value || null);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[9px] bg-white text-slate-500 border border-slate-200 rounded p-0.5 max-w-[65px] hover:text-slate-800 cursor-pointer focus:outline-none"
                                title="Move to Project"
                              >
                                <option value="">No proj</option>
                                {projects.map(p => (
                                  <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                              </select>

                              {/* Delete button */}
                              <button
                                onClick={(e) => handleDeleteChat(chat.id, e)}
                                className="p-0.5 hover:text-red-600 text-slate-400 rounded hover:bg-slate-200"
                                title="Delete Chat"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                  {chats.filter(c => {
                    if (activeProjectFilterId) return c.projectId === activeProjectFilterId;
                    if (activeTopicFilter) return c.topics?.includes(activeTopicFilter);
                    return !c.projectId;
                  }).length === 0 && (
                    <div className="text-center py-4 text-xs text-slate-400 italic">
                      No chats found.
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Profile footer */}
            <div className="p-4 border-t border-slate-200 bg-white flex flex-col gap-3 flex-shrink-0">
              <div className="flex items-center justify-between gap-3 text-slate-600">
                <div className="flex items-center gap-2 truncate">
                  <img 
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80" 
                    alt="avatar" 
                    className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50"
                  />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                      Career Learner
                    </p>
                    <p className="text-[10px] text-slate-500 truncate leading-none">
                      Guest Session
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleResetSession}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                  title="Reset Session"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* BACKDROP FOR MOBILE SIDEBAR */}
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 z-30 bg-black/40 md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* MAIN CHAT AREA */}
          <main className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
            
            {/* TOP BAR */}
            <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-slate-100 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg md:hidden"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-sm hidden md:block">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    {activeChatId ? (
                      <div className="flex items-center gap-2">
                        <h1 className="text-sm font-bold text-slate-800 truncate max-w-[200px] md:max-w-[400px]">
                          {chats.find(c => c.id === activeChatId)?.title || 'Conversation'}
                        </h1>
                        {chats.find(c => c.id === activeChatId)?.projectId && (
                          <span className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 rounded">
                            💼 {projects.find(p => p.id === chats.find(c => c.id === activeChatId)?.projectId)?.name}
                          </span>
                        )}
                      </div>
                    ) : (
                      <h1 className="text-sm font-bold text-slate-850">Career Trainer Coach</h1>
                    )}
                    <p className="text-[10px] text-slate-400 leading-none mt-0.5">
                      {activeChatId ? 'Active session' : 'New career roadmap session'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Storage Engine Status Badge */}
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-indigo-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                  <Database className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="text-[11px] font-bold text-indigo-700">Local Base (Offline)</span>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-250 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-400">
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${selectedModel === 'gemini-3.1-flash-lite' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                  <label htmlFor="model-select" className="text-[10px] uppercase text-slate-400 font-bold mr-1 hidden sm:inline">Model:</label>
                  <select
                    id="model-select"
                    value={selectedModel}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedModel(val);
                      localStorage.setItem('careertrainer_model', val);
                    }}
                    className="bg-transparent border-none text-[11px] font-bold text-slate-750 outline-none cursor-pointer py-0 focus:ring-0"
                  >
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                    <option value="gemini-3.1-flash-lite">Gemini 3.1 Lite</option>
                  </select>
                </div>

                {/* Progress Tracker Sidebar Toggle */}
                <button
                  onClick={() => setIsTrackerOpen(!isTrackerOpen)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
                    isTrackerOpen
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-700'
                  }`}
                  title="Toggle Skills &amp; Projects Progress Tracker"
                >
                  <Award className={`w-4 h-4 ${hasTrackerUpdatePulse ? 'animate-bounce text-indigo-600' : ''}`} />
                  <span className="hidden md:inline">Track Progress</span>
                  {hasTrackerUpdatePulse && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                    </span>
                  )}
                </button>
              </div>
            </header>

            {/* MESSAGE LIST OR DASHBOARD */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar bg-white">
              {activeChatId ? (
                // RENDER CHAT MESSAGES
                <div className="max-w-3xl mx-auto space-y-6">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div 
                        key={msg.id} 
                        className={`flex items-start gap-4 ${isUser ? '' : 'bg-indigo-50/25 p-4 rounded-xl border border-indigo-100/40'}`}
                      >
                        {/* Avatar */}
                        {isUser ? (
                          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0 shadow-sm">
                            <User className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
                            CT
                          </div>
                        )}

                        <div className="flex-1 space-y-2">
                          {renderMessageContent(msg.content)}

                          {/* Search Grounding Display */}
                          {!isUser && msg.groundingMetadata && (
                            <div className="mt-2 w-full">
                              <button
                                onClick={() => toggleGrounding(msg.id)}
                                className="flex items-center gap-1 text-[10px] font-semibold text-indigo-700 hover:text-indigo-900 transition-colors py-1 px-2 rounded bg-indigo-50/60 border border-indigo-100/50 cursor-pointer"
                              >
                                <Globe className="w-3 h-3 text-indigo-600" />
                                <span>Web references analyzed</span>
                                <ChevronDown className={`w-3 h-3 transition-transform ${expandedGroundingIds[msg.id] ? 'rotate-180' : ''}`} />
                              </button>

                              {expandedGroundingIds[msg.id] && (
                                <div className="mt-1.5 p-3.5 bg-slate-50/80 border border-slate-150 rounded-lg space-y-2 text-xs">
                                  {/* Web Search Queries */}
                                  {msg.groundingMetadata.webSearchQueries && (
                                    <div className="text-slate-600 font-medium text-[11px]">
                                      🔍 Queries searched: <span className="italic text-slate-800">"{msg.groundingMetadata.webSearchQueries.join(', ')}"</span>
                                    </div>
                                  )}

                                  {/* Citations */}
                                  {msg.groundingMetadata.groundingChunks && (
                                    <div className="space-y-1">
                                      <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Sources cited:</div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {msg.groundingMetadata.groundingChunks.map((chunk: any, i: number) => {
                                          if (chunk.web?.uri) {
                                            return (
                                              <a
                                                key={i}
                                                href={chunk.web.uri}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px] text-indigo-700 shadow-sm hover:border-indigo-300 hover:text-indigo-800 transition-all font-medium"
                                              >
                                                <ExternalLink className="w-2.5 h-2.5 text-slate-400 flex-shrink-0" />
                                                <span className="truncate max-w-[150px]">{chunk.web.title || chunk.web.uri}</span>
                                              </a>
                                            );
                                          }
                                          return null;
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Render streaming response */}
                  {isGenerating && streamingMessage && (
                    <div className="flex items-start gap-4 bg-indigo-50/25 p-4 rounded-xl border border-indigo-100/40">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
                        CT
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="relative">
                          {renderMessageContent(streamingMessage)}
                          {isGenerating && !streamingMessage.includes('[Error:') && (
                            <span className="inline-block w-1.5 h-3.5 ml-1 bg-indigo-500 animate-pulse align-middle"></span>
                          )}
                        </div>

                        {/* Grounding metadata shown mid-stream if captured */}
                        {streamingMetadata && (
                          <div className="mt-2 w-full">
                            <button
                              onClick={() => toggleGrounding('streaming')}
                              className="flex items-center gap-1 text-[10px] font-semibold text-indigo-700 hover:text-indigo-900 transition-colors py-1 px-2 rounded bg-indigo-50/60 border border-indigo-100/50 cursor-pointer"
                            >
                              <Globe className="w-3 h-3 text-indigo-600 animate-pulse" />
                              <span>Analysing web sources...</span>
                              <ChevronDown className={`w-3 h-3 transition-transform ${expandedGroundingIds['streaming'] ? 'rotate-180' : ''}`} />
                            </button>

                            {expandedGroundingIds['streaming'] && (
                              <div className="mt-1.5 p-3.5 bg-slate-50/80 border border-slate-150 rounded-lg space-y-2 text-xs shadow-inner">
                                {streamingMetadata.webSearchQueries && (
                                  <div className="text-slate-600 text-[11px]">
                                    🔍 Queries processed: <span className="italic text-slate-800">"{streamingMetadata.webSearchQueries.join(', ')}"</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Typing placeholder indicator */}
                  {isGenerating && !streamingMessage && (
                    <div className="flex items-start gap-4 bg-indigo-50/15 p-4 rounded-xl border border-indigo-100/20">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 animate-pulse">
                        CT
                      </div>
                      <div className="flex items-center gap-1 py-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-100"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-200"></span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              ) : (
                // NEW CHAT / DASHBOARD LANDING
                <div className="max-w-2xl mx-auto h-full flex flex-col justify-center py-8">
                  <div className="text-center mb-8">
                    <div className="inline-flex p-3 bg-indigo-50 text-indigo-700 rounded-xl mb-4 border border-indigo-100 shadow-sm">
                      <Sparkles className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-extrabold text-slate-850 tracking-tight">
                      Welcome to Career Trainer
                    </h2>
                    <p className="text-slate-500 text-xs mt-2 max-w-md mx-auto leading-normal">
                      Let's build your professional career roadmap. Get step-by-step guides to optimize resumes, conduct deep technical mock interview loops, or build industry portfolio projects.
                    </p>
                  </div>

                  {/* Bento Grid Suggestions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div 
                      onClick={() => {
                        setInputMessage('Help me refine my resume for a Data Analyst role, focusing on highlighting direct SQL and dashboarding projects.');
                      }}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100">
                          <FileText className="w-4 h-4" />
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 mb-1">Optimize Resume</h3>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        "Help me refine my resume for a Data Analyst role, focusing on projects."
                      </p>
                    </div>

                    <div 
                      onClick={() => {
                        setInputMessage('I have a technical interview coming up for a Frontend Engineer position. Conduct a mock interview with 3 key JavaScript/React questions.');
                      }}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md border border-emerald-100">
                          <MessageSquare className="w-4 h-4" />
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 mb-1">Mock Interview Practice</h3>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        "Conduct a mock interview for a Frontend Engineer position."
                      </p>
                    </div>

                    <div 
                      onClick={() => {
                        setInputMessage('What are some highly relevant Python portfolio projects I can build to showcase my data engineering and analytics skills? Please outline a project scope.');
                      }}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-1.5 bg-amber-50 text-amber-600 rounded-md border border-amber-100">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 transition-colors" />
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 mb-1">Build Portfolio Projects</h3>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        "Suggest relevant portfolio projects to showcase technical skills."
                      </p>
                    </div>

                    <div 
                      onClick={() => {
                        setInputMessage('Can you search the web for the latest high-paying remote job postings for entry-level Software Engineers or Cloud Architects? What are they asking for?');
                      }}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-1.5 bg-pink-50 text-pink-600 rounded-md border border-pink-100">
                          <Globe className="w-4 h-4" />
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-pink-600 transition-colors" />
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 mb-1">Live Job Search</h3>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        "Search the web for current remote entry-level software jobs."
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* INPUT PANEL */}
            <footer className="p-4 md:p-5 flex-shrink-0 bg-white border-t border-slate-100 shadow-[0_-2px_10px_rgba(0,0,0,0.01)]">
              <div className="max-w-3xl mx-auto">
                <form onSubmit={handlePromptSubmit} className="relative flex items-end bg-slate-50 border border-slate-200 rounded-xl p-2 focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-400 transition-all shadow-inner">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handlePromptSubmit(e);
                      }
                    }}
                    placeholder={activeChatId ? "Ask your career coach..." : "Ask anything to start a fresh chat..."}
                    className="flex-grow bg-transparent border-0 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 resize-none min-h-[38px] max-h-[200px]"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isGenerating}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-slate-100 disabled:text-slate-400 rounded-lg transition-all cursor-pointer shadow-sm flex-shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="flex items-center justify-between text-[10px] text-slate-400 px-2 mt-2.5 select-none">
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-600 transition-colors">
                      <input 
                        type="checkbox"
                        checked={useSearchGrounding}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setUseSearchGrounding(checked);
                          localStorage.setItem('careertrainer_use_search_grounding', checked ? 'true' : 'false');
                        }}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer transition-colors"
                      />
                      <Globe className={`w-3 h-3 transition-colors ${useSearchGrounding ? 'text-indigo-500 animate-pulse' : 'text-slate-400'}`} />
                      <span className={useSearchGrounding ? 'font-bold text-slate-600' : 'text-slate-450'}>
                        Enable Google Search Grounding (Web Search)
                      </span>
                    </label>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      useSearchGrounding 
                        ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      {useSearchGrounding ? 'Web Search Enabled (Billed/Limited)' : 'Free Tier'}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-[9px] tracking-wider text-slate-350">CAREER TRAINER v1.2</span>
                  </div>
                </div>
              </div>
            </footer>

          </main>
          
          {/* PROGRESS TRACKER SIDEBAR */}
          {isTrackerOpen && (
            <aside 
              id="progress-tracker-sidebar"
              className="fixed md:static inset-y-0 right-0 z-35 flex flex-col w-80 md:w-96 bg-white text-slate-800 border-l border-slate-200 transition-all duration-300 shadow-2xl md:shadow-none flex-shrink-0 h-full"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                    <Award className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Progress Tracker</h2>
                    <p className="text-[10px] text-slate-400">Skills &amp; Projects Completed</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => setIsTrackerOpen(false)}
                    className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="Close tracker"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-150 text-xs bg-slate-50/20 flex-shrink-0">
                <button
                  onClick={() => setTrackerTab('skills')}
                  className={`flex-1 py-3 text-center font-bold tracking-wide transition-colors border-b-2 cursor-pointer ${
                    trackerTab === 'skills'
                      ? 'border-indigo-600 text-indigo-600 font-extrabold'
                      : 'border-transparent text-slate-450 hover:text-slate-650'
                  }`}
                >
                  Skills ({trackedSkills.length})
                </button>
                <button
                  onClick={() => setTrackerTab('projects')}
                  className={`flex-1 py-3 text-center font-bold tracking-wide transition-colors border-b-2 cursor-pointer ${
                    trackerTab === 'projects'
                      ? 'border-indigo-600 text-indigo-600 font-extrabold'
                      : 'border-transparent text-slate-450 hover:text-slate-650'
                  }`}
                >
                  Projects ({trackedProjects.length})
                </button>
              </div>

              {/* Scrollable Panel Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-white">
                
                {trackerTab === 'skills' ? (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-widest">Skills Logged</span>
                      <button
                        onClick={() => setShowAddSkillForm(!showAddSkillForm)}
                        className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer hover:underline"
                      >
                        <Plus className="w-3 h-3" /> Add Skill
                      </button>
                    </div>

                    {showAddSkillForm && (
                      <form onSubmit={handleAddTrackedSkill} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <input
                          type="text"
                          placeholder="Skill name (e.g., Logistic Regression)..."
                          value={newSkillName}
                          onChange={(e) => setNewSkillName(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-md text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                          autoFocus
                          required
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={newSkillStatus}
                            onChange={(e) => setNewSkillStatus(e.target.value as 'learning' | 'mastered')}
                            className="text-[10px] p-1.5 bg-white border border-slate-250 rounded-md text-slate-700 cursor-pointer"
                          >
                            <option value="learning">⏳ Learning</option>
                            <option value="mastered">✅ Mastered</option>
                          </select>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setShowAddSkillForm(false)}
                              className="px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-2.5 py-1 text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="space-y-2">
                      {trackedSkills.map(sk => (
                        <div 
                          key={sk.id}
                          className="flex items-center justify-between p-3 bg-white border border-slate-150 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all"
                        >
                          <div className="flex items-start gap-2.5 min-w-0 flex-1 pr-2">
                            <button 
                              onClick={() => handleToggleSkillStatus(sk.id)}
                              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                                sk.status === 'mastered'
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : 'border-slate-300 hover:border-indigo-400 bg-white'
                              }`}
                              title={sk.status === 'mastered' ? "Mark as learning" : "Mark as mastered"}
                            >
                              {sk.status === 'mastered' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs font-semibold leading-tight truncate ${sk.status === 'mastered' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {sk.name}
                              </p>
                              <p className="text-[9px] text-slate-400 mt-0.5">
                                {sk.status === 'mastered' ? '🏆 Mastered' : '⏳ Learning'}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteTrackedSkill(sk.id)}
                            className="p-1 hover:text-red-600 text-slate-350 hover:bg-red-50 rounded transition-colors cursor-pointer flex-shrink-0"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}

                      {trackedSkills.length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-400 italic bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                          No skills added yet. Coach updates will appear here dynamically.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-widest">Simplified Rebuilds</span>
                      <button
                        onClick={() => setShowAddProjectForm(!showAddProjectForm)}
                        className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer hover:underline"
                      >
                        <Plus className="w-3 h-3" /> Add Project
                      </button>
                    </div>

                    {showAddProjectForm && (
                      <form onSubmit={handleAddTrackedProject} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <input
                          type="text"
                          placeholder="Project title (e.g., Walmart demand)..."
                          value={newTrackedProjName}
                          onChange={(e) => setNewTrackedProjName(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-md text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                          required
                        />
                        <textarea
                          placeholder="Brief business problem &amp; method details..."
                          value={newTrackedProjDesc}
                          onChange={(e) => setNewTrackedProjDesc(e.target.value)}
                          rows={2}
                          className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-md text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 resize-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={newTrackedProjStatus}
                            onChange={(e) => setNewTrackedProjStatus(e.target.value as any)}
                            className="text-[10px] p-1.5 bg-white border border-slate-250 rounded-md text-slate-700 cursor-pointer"
                          >
                            <option value="planning">📋 Planning</option>
                            <option value="in_progress">⚙️ Active</option>
                            <option value="completed">🎉 Completed</option>
                          </select>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setShowAddProjectForm(false)}
                              className="px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-2.5 py-1 text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="space-y-3">
                      {trackedProjects.map(pr => (
                        <div 
                          key={pr.id}
                          className="p-3.5 bg-white border border-slate-150 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-slate-800 truncate">{pr.name}</h4>
                              <p className="text-[11px] text-slate-500 mt-1 leading-normal text-slate-600">
                                {pr.description}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteTrackedProject(pr.id)}
                              className="p-1 hover:text-red-600 text-slate-350 hover:bg-red-50 rounded transition-colors cursor-pointer flex-shrink-0"
                              title="Delete project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-100 pt-2 mt-1">
                            <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Status:</span>
                            <div className="flex gap-1">
                              {(['planning', 'in_progress', 'completed'] as const).map(st => (
                                <button
                                  key={st}
                                  onClick={() => handleUpdateProjectStatus(pr.id, st)}
                                  className={`text-[9px] px-1.5 py-0.5 rounded cursor-pointer font-semibold transition-colors ${
                                    pr.status === st
                                      ? st === 'completed'
                                        ? 'bg-emerald-500 text-white font-bold'
                                        : st === 'in_progress'
                                          ? 'bg-indigo-600 text-white font-bold'
                                          : 'bg-amber-500 text-white font-bold'
                                      : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200/40'
                                  }`}
                                >
                                  {st === 'planning' ? 'Plan' : st === 'in_progress' ? 'Active' : 'Done'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}

                      {trackedProjects.length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-400 italic bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                          No projects tracked yet. Rebuild challenges suggested by Career Trainer will appear here.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Tips footer */}
              <div className="p-3.5 border-t border-slate-150 bg-slate-50 text-[10px] text-slate-500 leading-normal flex items-start gap-2 flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Coached Updates:</strong> As you discuss skills &amp; simplified rebuilds, Career Trainer will automatically log them here! You can also manage them manually.
                </span>
              </div>
            </aside>
          )}

          {/* PROJECT ASSIGNMENT POPUP / DIALOG (For new chat behavior) */}
          {showAssignProjectModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-5 border border-slate-150 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <Folder className="w-4 h-4 text-indigo-600" />
                    Assign to a Project?
                  </h3>
                  <button 
                    onClick={() => setShowAssignProjectModal(false)}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                  Group your conversations inside projects to keep related mock interviews, resumes, and project guides in one place.
                </p>

                <div className="space-y-3 mb-5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Select Project:</label>
                  <select
                    value={projectToAssignOnNewChat}
                    onChange={(e) => setProjectToAssignOnNewChat(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                  >
                    <option value="none">No Project (Flat list)</option>
                    {projects.map(proj => (
                      <option key={proj.id} value={proj.id}>{proj.name}</option>
                    ))}
                  </select>

                  <div className="text-xs flex items-center gap-1.5 text-slate-500">
                    <span>Or</span>
                    <button
                      onClick={() => {
                        setShowNewProjectInput(true);
                        setShowAssignProjectModal(false);
                      }}
                      className="text-indigo-600 hover:underline font-semibold"
                    >
                      + Create new project
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    onClick={() => {
                      setProjectToAssignOnNewChat('none');
                      handleCreateChat();
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => handleCreateChat()}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Confirm &amp; Start
                  </button>
                </div>
              </div>
            </div>
          )}

    </div>
  );
}
